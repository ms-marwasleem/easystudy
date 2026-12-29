/* MADE BY tools/build-app.py from the files named below. Do not edit here: edit those files, then run the script again. */
/* ===== js/map.js ===== */
/* MAP screen — the journey for one subject. */
/* ---------- Map: ONE template for every subject (only the names, pages and lessons come from the subject's data).
   All units on one road that zigzags in rows; units are boxes, lessons are numbered squares with their page signs beside the road,
   the car sits at the lesson the child opened last. The rows follow the screen direction (Arabic starts on the right). ---------- */
const LOCK=`<svg viewBox="0 0 60 68" aria-hidden="true">${PADLOCK}</svg>`;
/* a unit = a small book (the subject's book colour) with "Unit 1" on its cover; a locked one is wrapped in a fat chain with a padlock */
const CHAINLOCK=`<svg class="uchain" viewBox="0 0 100 100" aria-hidden="true">
  ${[0,1,2,3,4,5,6,7].map(k=>{ const h=k%2===0, x=9+k*11.7, w=h?15:8, hh=h?9:13; return `<rect x="${(x-w/2).toFixed(1)}" y="${(74-hh/2).toFixed(1)}" width="${w}" height="${hh}" rx="4" fill="none" stroke="var(--btn-ol)" stroke-width="6.500"/><rect x="${(x-w/2).toFixed(1)}" y="${(74-hh/2).toFixed(1)}" width="${w}" height="${hh}" rx="4" fill="none" stroke="var(--lock-metal)" stroke-width="3.200"/><path d="M${(x-w/2+2).toFixed(1)} ${(74-hh/2).toFixed(1)}h${(w*.4).toFixed(1)}" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity=".9"/>`; }).join('')}
  <g transform="translate(26 44) scale(.8)">${PADLOCK}</g></svg>`;
/* map label = mapLabel() in core.js (letters only) */
function mapName(t){ return mapLabel(t); }
function unitBox(u,st){
  const b=(SUBJECT&&SUBJECT.book)||'blue';
  return `<div class="ubox ${st}"><img src="data/books/${b}.png" width="352" height="364" alt="" draggable="false">${u.label?`<b class="gt${/[\u0600-\u06FF]/.test(u.label)?' ar':''} lab${/^[\d\s]+$/.test(u.label)?' nums':''}"><span>${u.label}</span></b>`:`<b class="gt${isAr()?' ar':''}"><small>${GT(tr('Unit'))}</small><span class="n">${num(u.unit)}</span></b>`}${st==='locked'?CHAINLOCK:st==='soon'?`<span class="usoon">${tr('Soon')}</span>`:''}</div>`;
}
function mkLesson(m,nextL,isCur,isLast,st,coins,lockUnit){
  st=st||(m.file?'open':'soon'); const open=st==='open', n=lessonStars(m.id);
  const s=el('div','jl '+st+(isCur?' cur':'')+(m.testsOnly?' to':'')); s.dataset.stars=n; s.dataset.touched=lessonTouched(m)?1:0; s.dataset.name=mapName(m.title||m.planned||'');
  // the lesson sits on the road: a round badge with its number, the stars above it, the name in a pill across its bottom edge.
  // 'soon' = faded + "Soon" pill, 'locked' = the chunky padlock on the badge. From an open lesson its pages stand beside the road as little signs.
  s.innerHTML=`<div class="jbox">`+(st!=='soon'?`<span class="js">${Array.from({length:lessonParts(m)},(_,k)=>`<span>${STAR(k<n)}</span>`).join('')}</span>`:`<span class="jsoon">${tr('Soon')}</span>`)+
    `<button class="jcard" aria-label="${open?`Lesson ${m.lesson} ${m.title}`:`Lesson ${m.lesson} ${st}`}"><b class="jn${/-/.test(m.lesson)?' two':''}">${/review|revision|مراجعة/i.test(m.title||m.planned||'')?'R':num(m.lesson)}</b>${st==='locked'?`<span class="jlock">${LOCK}</span>`:''}</button>`+
    (st==='soon'?`<span class="jt soon gt${isAr()?' ar':''}">${GT(mapName(m.title||m.planned||tr('Soon')))}</span>`:`<span class="jt gt${isAr()?' ar':''}">${lessonTitleHTML(m.title)||GT(mapName(m.title))}</span>`)+`</div>`+
    (open&&typeof bookSides==='function'?bookSides(m,nextL):'');
  if(isLast) s.classList.add('last');
  $('.jbox',s).addEventListener('click',()=>{   // the whole box (number, stars, name) opens the lesson
    hideHint(); if(open){ blip(600); openLesson(m); } else if(st==='locked') lockTap(lockUnit?'unit':'lesson',lockUnit||m,coins,`<span class="jlockbig">${LOCK}</span>`,()=>openMap()); /* js/coins.js: open with coins / a free pick */ else message(tr('Soon!'),isAr()?'الدرس ده قريبًا!':COURSE.hints.soonLesson,`<span class="car">${CAR('sad')}</span>`); });
  const go=(t,p)=>{ hideHint(); blip(600); bookOpen(m,t,p); };
  $$('.jpm:not(.ex):not(.tl):not(.rv)',s).forEach(b=>b.addEventListener('click',()=>go(b.dataset.tab,+b.dataset.p)));
  $$('.jpm.ex:not(.rv)',s).forEach(b=>b.addEventListener('click',()=>{ hideHint(); blip(600); openExam(m,m.exams.find(x=>x.id===b.dataset.ex)); }));   // red signs: exam papers
  $$('.jpm.rv',s).forEach(b=>b.addEventListener('click',()=>{ hideHint(); blip(600); const t=SUBJECT.lessons.find(x=>x.folder===b.dataset.rev); if(t) bookOpen(t,'booklet',+b.dataset.p); }));   // red sign: a revision (a lesson folder of its own, hidden from the road)
  $$('.jpm.tl',s).forEach(b=>b.addEventListener('click',()=>{ hideHint(); blip(600); toolOpen(5); }));   // yellow circles: helper tools
  return s;
}
function drawMap(redraw){
  const j=el('div','journey vmap'); return drawMapAll(j,redraw);
}
// ---- VERTICAL MAP (one template for every subject): an open book page. A smooth zigzag road runs down it through the unit books and the lesson
// buttons (lessons swing left / right alternately). Each lesson's page signs stand ON the road, left and right in turn, each tied to the road by a
// small dotted line; the lesson's name is written on the page beside its button. Everything is placed here (rem-based sizes), so each lesson takes
// exactly the room its pages need, the same gap everywhere, and the road is drawn through the nodes.
const KINDS=[['bk0','Book'],['pts','PTS'],['bk','Booklet'],['tl','Tool'],['ex','Test']];
const kindOf=jp=>jp.classList.contains('pts')?'pts':jp.classList.contains('bk')?'bk':jp.classList.contains('tl')?'tl':(jp.classList.contains('ex')||jp.classList.contains('rv'))?'ex':'bk0';
const MAPF={};
function drawMapAll(j,redraw){
  const wrap=$('#mapWrap'), units=SUBJECT.units||[{unit:1}], lessons=SUBJECT.lessons.filter(l=>!l.hidden);
  const openOf=u=>!!u.exams||lessons.some(l=>l.unit===u.unit&&l.file);
  const curM=curLessonOf(lessons.filter(l=>l.file))||lessons[0], items=[];
  j.innerHTML=`<svg class="jroad" aria-hidden="true"></svg><div class="jcar"></div>`;
  units.forEach(u=>{
    const ua=accessOf(u,openOf(u),'u:'+SUBJECT.id+':'+u.unit,units.indexOf(u),'unit'), ust=ua.st, box=el('div','jend'); box.innerHTML=unitBox(u,ust);
    $('.ubox',box).addEventListener('click',()=>{ hideHint(); if(ust==='open') blip(600); else if(ust==='locked') lockTap('unit',u,ua.coins,unitBox(u,'locked'),()=>openMap()); /* js/coins.js */ else message(tr('Soon!'),isAr()?`${tr('Unit')} ${num(u.unit)} قريبًا!`:`Unit ${u.unit} is coming soon!`,unitBox(u,'soon')); });
    j.append(box); items.push({k:'u',el:box});
    const list=[]; let tests=null; lessons.filter(l=>l.unit===u.unit).forEach(l=>{ list.push(l); (l.weekly||[]).forEach((w,k)=>list.push({unit:l.unit,lesson:'',folder:'w'+l.folder+k,id:SUBJECT.id+':w'+l.folder+k,title:'',exams:[w],tabs:[],testsOnly:true,weekly:true})); });   // a weekly assessment (lesson "weekly" in subject.json): its own map item right AFTER that lesson (Marwa 2026-11-06)
    if(u.exams) (u.exams.every(e=>e.only)?u.exams.map((e,k)=>[e,k]):[[null,0]]).forEach(([e,k])=>list.push({unit:u.unit,lesson:'',folder:'t'+u.unit+(e?'-'+k:''),id:SUBJECT.id+':t'+u.unit+(e?'-'+k:''),title:'',exams:e?[e]:u.exams,tabs:[],testsOnly:true}));   // exams that show ONE page each ("only") = each its own map item, never several signs/buttons together (Marwa 2026-11-06)
      // a unit made only of tests (final assessments): one separate map item each, no lesson circle   // a unit's Tests always come after its LAST lesson
    list.forEach((m,i)=>{ const la=m.testsOnly?{st:'open'}:accessOf(m,!!m.file,'l:'+m.id), byUnit=la.st==='open'&&ust==='locked'&&!(ESET.items['l:'+m.id]||{}).st&&!coinUnlocked('l:'+m.id);   // a lesson of a locked unit is locked too (a tap offers the whole unit)
      const L=mkLesson(m,list[i+1],m===curM,i===list.length-1,byUnit?'locked':la.st,byUnit?ua.coins:la.coins,byUnit?u:null), signs=$$('.jpg',L); let nm=$('.jt',L);
      if(i<list.length-1&&!m.weekly&&!m.testsOnly) { const ex=signs.filter(g=>$('.jpm.ex',g)); if(ex.length){ ex.forEach(g=>{ signs.splice(signs.indexOf(g),1); g.remove(); }); (tests=tests||[]).push(...ex); } }
      if(i===list.length-1&&tests){ signs.push(...tests); tests=null; }
      [nm,...signs].forEach(e=>{ if(e) e.dataset.touched=L.dataset.touched; }); $$('.jside',L).forEach(s=>s.remove()); if(nm&&m.testsOnly){ nm.remove(); nm=null; } if(nm){ j.append(nm); nm.addEventListener('click',()=>$('.jbox',L).click()); } j.append(L); signs.forEach(s=>j.append(s)); items.push({k:'l',el:L,signs,name:nm}); });
  });
  // the subject title + road/grid toggle sit on the map screen itself (over the top of the map, not inside it), so their edges line up with the
  // helper bar above: title under the home button, toggle under the star counter (Marwa 2026-11-05)
  j._items=items; wrap.innerHTML=''; const mt=$('#map>.mtitle'); if(mt) mt.remove();
  wrap.insertAdjacentHTML('beforebegin',`<div class="mtitle"><div><b${isAr()?' class="ar"':''}>${SUBJECT.name}</b><small>${tr(COURSE.grade)} · ${tr(COURSE.term)}</small></div><button class="mview" id="mapView" aria-pressed="false"></button></div>`); wrap.append(j);
  $('#mapView').addEventListener('click',()=>{ hideHint(); blip(300); setMapView(mapView()==='grid'?'road':'grid',true); });
  j.dataset.f=MAPF[subjKey()]||'';
  mapTabs(j); applyMapFilter(j,false);
  placeCar(Math.max(0,$$('.jl',j).findIndex(e=>e.classList.contains('cur'))), !redraw);
  buildGrid(j,wrap); setMapView(mapView(),true,true);
}
// ---- GRID VIEW (the second face of the map, for long subjects): every unit as a row of numbered lesson circles; tests / reviews / tools follow their lesson.
// No page numbers. It holds no logic of its own: a cell is a button that taps the real road element (lesson box, unit book, test sign), so states and
// opening behave exactly like the road. The choice (road / grid) is remembered on the device.
const mapView=()=>{ try{ return localStorage.getItem('es.mapview')==='grid'?'grid':'road'; }catch(e){ return 'road'; } };
function buildGrid(j,wrap){
  const g=el('div','mgrid'); let cells=null; if(isAr()) g.dir='rtl';   // Arabic: units start at the right, lessons run right to left
  const cell=(cls,html,target,label)=>{ const b=el('button','gc '+cls,html); if(label) b.setAttribute('aria-label',label); b.addEventListener('click',()=>target.click()); return b; };
  const newRow=()=>{ const row=el('section','gu'); cells=el('div','gcells'); row.append(cells); g.append(row); return row; };
  j._items.forEach(it=>{
    if(it.k==='u'){ const row=newRow(), ub=$('.ubox',it.el), c=ub.cloneNode(true); c.classList.add('gub'); c.addEventListener('click',()=>ub.click()); row.prepend(c); return; }
    if(!cells) newRow();
    if(it.el.classList.contains('to')){ it.signs.filter(s=>$('.jpm.ex',s)).forEach(s=>{ const jp=$('.jpm',s); cells.append(cell('gt ex',jp.innerHTML,jp,jp.getAttribute('aria-label'))); }); return; }
    const L=it.el, st=['soon','locked'].find(x=>L.classList.contains(x))||'open';
    // the circle + stars (or Soon pill) are the road's own parts copied as they are, so the grid looks exactly like the road (Marwa 2026-11-05)
    const top=$('.js,.jsoon',L), jc=$('.jcard',L);
    const b=cell('gl '+st+(L.classList.contains('cur')?' cur':''),`${top?top.outerHTML:''}<span class="jcard">${jc.innerHTML}</span>${L.dataset.name?`<span class="gname${isAr()?' ar':''}">${L.dataset.name}</span>`:''}`,$('.jbox',L),$('.jcard',L).getAttribute('aria-label'));
    b.dataset.touched=L.dataset.touched; cells.append(b);
    it.signs.filter(s=>$('.jpm.ex,.jpm.tl',s)).forEach(s=>{ const jp=$('.jpm',s); cells.append(cell('gt '+(jp.classList.contains('tl')?'tl':'ex'),jp.innerHTML,jp,jp.getAttribute('aria-label'))); });
  });
  wrap.append(g);
}
function setMapView(v,scroll,first){
  const wrap=$('#mapWrap'), j=$('.journey',wrap); if(!wrap||!j) return;
  $('#map').dataset.view=v; try{ localStorage.setItem('es.mapview',v); }catch(e){}
  const b=$('#mapView'); if(b){ b.innerHTML=ICON[v==='grid'?'road':'grid']; b.setAttribute('aria-label',v==='grid'?(isAr()?'الطريق':'Road'):(isAr()?'المصفوفة':'Grid')); b.setAttribute('aria-pressed',v==='grid'); }
  if(v==='road'&&!first){ mapLayout(j); placeCar(Math.max(0,$$('.jl',j).findIndex(e=>e.classList.contains('cur'))),false); }
  const t=v==='grid'?$('.gl.cur',wrap):$('.jl.cur',j);
  if(t&&scroll){ const o=v==='grid'?t.getBoundingClientRect().top-wrap.getBoundingClientRect().top+wrap.scrollTop:t.offsetTop; wrap.scrollTop=Math.max(0,o-wrap.clientHeight*.38); }
}
// the bookmarks at the bottom: only the kinds this subject really has. Tap one = only those signs show and the page scrolls to the first;
// tap it again (or the page itself) = everything shows (default).
function mapTabs(j){
  const g=$('#mapTabs'); if(!g) return; const have=new Set($$('.jpm',j).map(kindOf));
  g.innerHTML=KINDS.filter(([k])=>have.has(k)).map(([k,n])=>`<button class="mtab mt-${k}" data-k="${k}" aria-pressed="false"><span>${tr(n)}</span></button>`).join('');
  $$('.mtab',g).forEach(b=>b.addEventListener('click',()=>{ hideHint(); blip(300);
    const key=subjKey(); MAPF[key]=MAPF[key]===b.dataset.k?'':b.dataset.k; j.dataset.f=MAPF[key]; applyMapFilter(j,!!MAPF[key]); }));
}
function applyMapFilter(j,focus){
  const f=j.dataset.f||'', wrap=j.parentElement;
  $$('.jpg',j).forEach(p=>{ const jp=$('.jpm',p); p.style.display=(!f||kindOf(jp)===f)?'':'none'; });
  $$('.mtab').forEach(b=>{ const on=b.dataset.k===f; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  mapLayout(j); placeCar(Math.max(0,$$('.jl',j).findIndex(e=>e.classList.contains('cur'))),false);
  if(focus){ const first=$$('.jpg',j).find(p=>p.style.display!==''?false:true); if(first) wrap.scrollTo({top:Math.max(0,first.offsetTop-wrap.clientHeight*.3),behavior:'smooth'}); }
}
function mapLayout(j){
  const fs=parseFloat(getComputedStyle(j).fontSize)||16, W=j.clientWidth, cx=W/2;
  const sway=Math.min(W*.2,4.4*fs), off=2.6*fs, step=3.6*fs, rh=.75*fs;
  let y=fs*3.4, side=-1, lastY=0; const pts=[], place=[];
  // all sizes are read first, then everything is placed: reading a size right after moving something made the browser redo the whole
  // page layout for every sign (about a second on a tablet, on every open of the map)
  j._items.forEach(it=>{ if(it.k==='u') it.el.style.left=cx+'px'; });
  const sz=new Map(), size=e=>{ if(e&&!sz.has(e)) sz.set(e,{w:e.offsetWidth,h:e.offsetHeight}); return e?sz.get(e):null; };
  j._items.forEach(it=>{ if(it.k==='u') size(it.el); else { const c=$('.jcard',it.el); it.cTop=c?c.offsetTop:1.8*fs; it.cH=c?c.offsetHeight:2.9*fs; size(it.name); it.signs.forEach(s=>{ if(s.style.display!=='none') size($('.jpm',s)); }); } });
  j._items.forEach(it=>{
    if(it.k==='u'){ const e=it.el; e.style.top=y+'px'; const h=size(e).h; pts.push([cx,y+h*.55]); y+=h+fs*1.2; return; }
    const L=it.el, x=cx+side*sway; side=-side; if(L.classList.contains('cur')) y+=4.2*fs; L.style.left=x+'px'; L.style.top=y+'px';
    // the road runs through the circle's centre; the name pill sits ON the circle's bottom edge (overlaps it a little, no gap; Marwa 2026-11-04)
    const cy=y+it.cTop+it.cH/2, cb=y+it.cTop+it.cH; pts.push([x,cy]); lastY=cy;
    let belowName=cb;
    const nm=it.name; if(nm){ const ns=size(nm), nw=ns.w, nx=Math.max(nw/2+fs*.4,Math.min(W-nw/2-fs*.4,x)), nt=cb-.35*fs; nm.style.left=nx+'px'; nm.style.top=nt+'px'; belowName=nt+ns.h; }
    const vis=it.signs.filter(s=>s.style.display!=='none'); let ry=belowName+fs*.9;
    for(let r=0;r*2<vis.length;r++){ const pair=vis.slice(r*2,r*2+2), h=Math.max(...pair.map(s=>size($('.jpm',s)).h)); pair.forEach((s,k)=>place.push({s,yc:ry+h/2,left:k===0})); lastY=ry+h/2; ry+=h+fs*.9; }
    y=vis.length?ry+fs*.3:belowName+fs*1.4;
  });
  j.style.height=(y+fs*1.5)+'px';
  const svg=$('.jroad',j), H=y+fs*1.5; if(!pts.length) return;
  const all=[[pts[0][0],Math.max(0,pts[0][1]-fs*2)],...pts,[pts[pts.length-1][0],Math.max(pts[pts.length-1][1]+fs*.2,lastY)]];   // the road ENDS at the last lesson (or its last page signs), never runs on into the empty page (Marwa 2026-11-04)

  let d=`M${all[0][0].toFixed(1)},${all[0][1].toFixed(1)}`;
  const segs=[];
  for(let k=0;k<all.length-1;k++){ const a=all[Math.max(0,k-1)],b=all[k],c=all[k+1],e=all[Math.min(all.length-1,k+2)];
    const c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6], c2=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6]; segs.push([b,c1,c2,c]);
    d+=` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`; }
  const rb=1.5*fs; svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.setAttribute('width',W); svg.setAttribute('height',H);
  svg.innerHTML=`<path class="rbase" d="${d}" fill="none" stroke-width="${rb}" stroke-linecap="round"/><path class="rdone" d="${d}" fill="none" stroke-width="${rb}" stroke-linecap="round" stroke-dasharray="0 99999"/><path class="rdash" d="${d}" fill="none" stroke-width="${(.14*fs).toFixed(2)}" stroke-linecap="round" stroke-dasharray="${(.55*fs).toFixed(1)} ${(.6*fs).toFixed(1)}"/>`;
  j._road=$('.rbase',svg); j._done=$('.rdone',svg);
  const bz=(s,t)=>{ const u=1-t, w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t]; return [w[0]*s[0][0]+w[1]*s[1][0]+w[2]*s[2][0]+w[3]*s[3][0], w[0]*s[0][1]+w[1]*s[1][1]+w[2]*s[2][1]+w[3]*s[3][1]]; };
  const xAt=yy=>{ let a=0,b=segs.length-1; while(a<b){ const mid=(a+b)>>1; if(segs[mid][3][1]<yy) a=mid+1; else b=mid; }   // the segment that holds this height, then bisect inside it (no slow svg path measuring)
    const s=segs[a]; let lo=0,hi=1; for(let k=0;k<16;k++){ const mid=(lo+hi)/2; if(bz(s,mid)[1]<yy) lo=mid; else hi=mid; } return bz(s,lo)[0]; };
  place.forEach(p=>{ const s=p.s, jp=$('.jpm',s), {w,h}=size(jp), rx=xAt(p.yc), ln=$('.jsl',s), len=off-rh;
    // a sign never leaves the screen (Ahmed 2026-12-10): keep it inside the journey width; the dotted line takes up what moved
    // (the group is the box + its dotted line: the box end is the group end on the right, the group start on the left)
    const sx=p.left?rx-off-w:rx+rh, lo=.3*fs, hi=W-.3*fs; let cx2=sx, ln2=len;
    if(p.left){ if(sx<lo){ ln2=len-(lo-sx); cx2=lo; } } else { const ov=sx+len+w-hi; if(ov>0) ln2=len-ov; }
    if(ln2<0){ if(!p.left) cx2+=ln2; ln2=0; }   // no room even without the line: the box itself moves in
    ln.style.width=ln2+'px'; s.classList.toggle('lf',p.left); s.classList.toggle('rt',!p.left);
    s.style.top=(p.yc-h/2)+'px'; s.style.left=cx2+'px'; });
}
// (the unit book picture carries its size, 352x364, so its place on the map is right even before the picture has arrived)
// the pop-in of the signs: only the ones on the screen, all within about half a second (all 49 one after another took 3 s on every open,
// and the iPad showed the map piece by piece). Signs further down are simply there when the child scrolls.
function popOnScreen(sel,from){ const w=$('#mapWrap'); if(!w) return; const r=w.getBoundingClientRect();
  const on=$$(sel,w).filter(e=>{ const b=e.getBoundingClientRect(); return b.bottom>r.top-40&&b.top<r.bottom+40&&b.width; });
  if(on.length) G.from(on,{scale:from,opacity:0,duration:TM('--t-pop',.22),ease:'power2.out',stagger:Math.min(.03,.3/on.length),clearProps:'transform,opacity'}); }
function placeCar(i, drive){
  const j=$('.journey'), L=$$('.jl',j), car=$('.jcar',j), cur=L[i]; if(!cur||!car) return;
  putCar(car); const road=j._road; if(!road) return;
  const jr=j.getBoundingClientRect(), cc=$('.jcard',cur).getBoundingClientRect(), cy=cc.top+cc.height/2-jr.top, cw=car.offsetWidth||80, tot=road.getTotalLength();
  let lo=0,hi=tot; for(let k=0;k<22;k++){ const mid=(lo+hi)/2; if(road.getPointAtLength(mid).y<cy) lo=mid; else hi=mid; }
  const at=Math.max(0,lo-cw*1.1), q=road.getPointAtLength(at);
  car.style.left=q.x+'px'; car.style.top=(q.y-cw*.12)+'px';
  j._done.setAttribute('stroke-dasharray',`${at} ${tot+10}`);
  if(anim&&drive){
    G.from(car,{y:-cw*.9,opacity:0,duration:.8,ease:'power2.out',onStart:()=>G.to($$('.wheel',car),{rotation:360,transformOrigin:'50% 50%',duration:.4,repeat:2,ease:'none'})});
    queueMicrotask(()=>{ popOnScreen('.jl .jcard',.7); popOnScreen('.jend .ubox',.85); });   // after the map scrolled to the current lesson
    G.to('.jl.cur .jcard',{scale:1.07,duration:.7,yoyo:true,repeat:-1,ease:'sine.inOut',delay:1});
  }
}
// the signs are measured, so when the fonts arrive later (first open on a phone) the map is laid out again: no number overflowing its box (Ahmed 2026-12-10)
function mapRelayoutOnFonts(){ if(!document.fonts||!document.fonts.ready) return; if(!mapRelayoutOnFonts.on){ mapRelayoutOnFonts.on=1; let t=0; document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>{ clearTimeout(t); t=setTimeout(()=>{ const j=$('.journey'); if(j&&!$('#map').hidden){ const cur=Math.max(0,$$('.jl',j).findIndex(e=>e.classList.contains('cur'))); mapLayout(j); placeCar(cur,false); } },60); }); } document.fonts.ready.then(()=>{ const j=$('.journey'); if(j&&!$('#map').hidden){ const cur=Math.max(0,$$('.jl',j).findIndex(e=>e.classList.contains('cur'))); mapLayout(j); placeCar(cur,false); } }).catch(()=>{}); }
function openMap(){ stopVoice();
  if(!SUBJECT) SUBJECT=COURSE.subjects.find(s=>s.open);
  stopAll(); vStop(); clearMarks(); show('map');
  drawMap(); mapRelayoutOnFonts(); showHint($(mapView()==='grid'?'.gl.cur .jcard':'.jl.cur .jcard'),isAr()?'اضغط هنا لتبدأ!':COURSE.hints.map,1500,'map');
}
let rsT=0; addEventListener('resize',()=>{ clearTimeout(rsT); rsT=setTimeout(()=>{ if($('#map').hidden) return;
  const j=$('.journey'), cur=Math.max(0,$$('.jl').findIndex(e=>e.classList.contains('cur')));
  if(j){ mapLayout(j); placeCar(cur,false); } },200); });
// moving the map with the mouse (drag), the finger (the page's own touch scrolling) or the wheel (also sideways when the map is only wider than the screen)
(function(){
  const w=$('#mapWrap'); let dn=null, moved=false;
  w.addEventListener('pointerdown',e=>{ if(e.pointerType==='touch'||e.button) return; dn={x:e.clientX,y:e.clientY,sl:w.scrollLeft,st:w.scrollTop}; moved=false; });
  addEventListener('pointermove',e=>{ if(!dn) return; const dx=e.clientX-dn.x, dy=e.clientY-dn.y;
    if(!moved&&Math.hypot(dx,dy)>6){ moved=true; w.classList.add('drag'); }
    if(moved){ w.scrollTop=dn.st-dy; e.preventDefault(); } });
  const up=()=>{ dn=null; w.classList.remove('drag'); setTimeout(()=>moved=false,0); };
  addEventListener('pointerup',up); addEventListener('pointercancel',up);
  w.addEventListener('click',e=>{ if(moved){ e.stopPropagation(); e.preventDefault(); } },true);
  w.addEventListener('click',e=>{ const j=$('.journey',w); if(j&&j.dataset.f&&!e.target.closest('.jpm,.jbox,.ubox,.jt')){ MAPF[subjKey()]=''; j.dataset.f=''; applyMapFilter(j,false); } });
  w.addEventListener('wheel',e=>{ const v=w.scrollHeight>w.clientHeight+1, h=w.scrollWidth>w.clientWidth+1;
    if(!v&&h&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){ w.scrollLeft+=e.deltaY; e.preventDefault(); } },{passive:false});
})();
;
/* ===== js/lesson.js ===== */
/* LESSON screen — header, reading tab (dialog + recording), tab bar and side buttons. */
/* ---------- Lesson ---------- */
// every path inside a lesson.json is relative to that lesson's own folder
function fixPaths(L,file){
  const base=file.slice(0,file.lastIndexOf('/')+1), R=p=>p&&!/^(https?:|\/|data:)/.test(p)?base+p:p;
  L.base=base; L.scene=R(L.scene); L.picture=R(L.picture); L.pictureTall=R(L.pictureTall); L.pagePictures=(L.pagePictures||[]).map(R); L.pagePicturesTall=(L.pagePicturesTall||[]).map(R); (L.pageAudio||[]).forEach(a=>{ a.normal=R(a.normal); a.slow=R(a.slow); }); if(L.audio){ L.audio.normal=R(L.audio.normal); L.audio.slow=R(L.audio.slow); }
  if(L.vocab&&typeof vocabFor==='function') L.vocab=vocabFor(L.vocab);   // school-only words (js/curriculum.js)
  (L.vocab||[]).forEach(v=>{ v.img=R(v.img); if(v.audio){ v.audio.word=R(v.audio.word); v.audio.again=R(v.audio.again); v.audio.ar=R(v.audio.ar); } if(v.rel){ v.rel.labelAudio=R(v.rel.labelAudio); v.rel.audio=R(v.rel.audio); } (v.parts||[]).forEach(p=>{ p.audio=R(p.audio); p.blend=R(p.blend); }); });
  (L.lines||[]).forEach(l=>{ l.pic=R(l.pic); });
  Object.values(L.bk||{}).forEach(b=>{ b.img=R(b.img); });
  if(L.figure) (L.figure.formula||[]).forEach(x=>{ x.img=R(x.img); });
  L.praise=R(L.praise);
  ((L.math&&(L.math.bonds||L.math).rows)||[]).forEach(r=>{ r.audio=R(r.audio); });
  if(L.math&&L.math.line){ const ln=L.math.line; ln.rows.forEach(r=>{ r.audio=R(r.audio); }); ln.small.audio=R(ln.small.audio); ln.big.audio=R(ln.big.audio); ln.textAudio=R(ln.textAudio); }
  if(L.letter&&typeof fixLetterPaths==='function') fixLetterPaths(L.letter,R);
  return L;
}
async function openLesson(m,_ok){
  if(!_ok&&lockGuard(m,()=>openLesson(m,1))) return;   // js/coins.js: a locked lesson shows the locked popup instead
  stopVoice(); markOpened(m.id); if(typeof trackLesson==='function') trackLesson(m.id);   // js/track.js
  if(!LESSON || LESSON.id!==m.id){
    busy(true);
    try{ LESSON=fixPaths(await get(m.file), m.file); LESSON.id=m.id; if(m.src){ LESSON.unit=m.unit; LESSON.lesson=m.lesson; LESSON.title=m.title||LESSON.title; if(m.tabs) LESSON.tabs=m.tabs.slice(); if(!(LESSON.tabs||[]).includes('words')) LESSON.vocab=[]; } if(m.head!=null) LESSON.head=m.head; if(LESSON.tabs) LESSON.tabs=currTabs(LESSON.tabs); /* m.src = the second lesson of a book unit (partSets, js/curriculum.js); m.head = the header text without "Unit n" (German) */ if(typeof libSplitFix==='function'&&SUBJECT&&SUBJECT.id==='arabic') libSplitFix(LESSON.vocab); }catch(e){ busy(false); message('Oops!','This lesson did not load. Check the internet and try again.'); return; }
    if(typeof mVocabPics==='function'&&(LESSON.vocab||[]).some(v=>/^data:draw,/.test(v.img||''))) await mVocabPics(LESSON);   // maths WORDS tab: the pictures are drawn
    preloadImgs([LESSON.scene,LESSON.picture,...(LESSON.pagePictures||[]),...(LESSON.vocab||[]).map(v=>v.img),...(LESSON.lines||[]).map(l=>l.pic),...Object.values(LESSON.bk||{}).map(b=>b.img)]);
    if(/^math/.test(SUBJECT.id)&&typeof mathNumsLoad==='function') await mathNumsLoad();
    player.bufs={}; player.ready=null; vs.i=0; rd.page=1; rd.done={}; rd.slideAuto=true; ensureAudio().catch(()=>{}); busy(false);   // an Arabic story not recorded yet (requested slot) stays silent: no error
  }
  rd.halted=false; rd.hold=false; show('lesson'); LESSON.tool=m.tool||null; LESSON.toolN=m.toolN||5;
  $('#lessonMeta').textContent=`${SUBJECT.name} · ${tr(COURSE.grade)} · ${tr(COURSE.term)}`;
  $('#lessonTitle').textContent=LESSON.head!=null?`${LESSON.head}${LESSON.title}`:isAr()?`${LESSON.unitLabel||`${tr('Unit')} ${num(LESSON.unit)}`} · ${tr('Lesson')} ${num(LESSON.lesson)} · ${LESSON.title}`:`Unit ${LESSON.unit} · Lesson ${LESSON.lesson} · ${LESSON.title}`;
  $('#stage').style.setProperty('--scene',`url("${new URL(LESSON.scene,location.href).href}")`);   // full address: css files live in css/
  switchTab(LESSON.tabs?LESSON.tabs[0]:'read'); fitTitle();   // (the Lesson tab reads by itself: switchTab -> readAuto)
  if(!LESSON.tabs&&typeof qLoad==='function') qLoad().then(()=>{ if(LESSON&&LESSON.id===m.id) paintTabs(); }); pop('.l-head > *',{y:-20}); pop('.tabs .tab',{y:30,delay:.1});
}

/* ---------- Audio (lesson recordings are separate mp3 files) ---------- */
const rd={auto:false,autoT:0,page:1,done:{},words:[],lineEls:[],spotEls:[],playing:false,slow:false,pick:{},stopAt:null,full:false,cur:-1,curLine:-1,raf:0};
const player={ctx:null,bufs:{},ready:null,src:null,run:false,startCtx:0,startT:0,pos:0};
const AC=window.AudioContext||window.webkitAudioContext, nap=ms=>new Promise(r=>setTimeout(r,ms));
// after the phone locks (or the app is in the background) the speaker can stay asleep: wake it, and if it will not wake, make a new one
async function ensureCtx(){
  player.ctx=ac();   // the one shared speaker (core.js)
  for(let k=0;k<2&&player.ctx.state!=='running';k++){
    try{ await Promise.race([player.ctx.resume(),nap(400)]); }catch(e){}
    if(player.ctx.state!=='running') player.ctx=newSpeaker();
  }
  try{ await Promise.race([player.ctx.resume(),nap(400)]); }catch(e){}
  return player.ctx=SND.ctx;
}
/* MULTI-SEGMENT lesson (RULES.md "Segment slides"): lesson.json "pageAudio":[{normal,slow?,start}] = one recording per slide. They are laid on one timeline (slide k starts at "start"
   seconds, the lesson's word times are on that timeline) so reading, pages, speed and highlight work as for a single recording. No "slow" file = the normal one played at slowRate. */
async function pagesAudio(dec){
  const L=LESSON.pageAudio, f=1/(LESSON.audio.slowRate||.75), sr=player.ctx.sampleRate;
  const n=await Promise.all(L.map(a=>dec(a.normal))), s=L.every(a=>a.slow)?await Promise.all(L.map(a=>dec(a.slow))):null;
  const mix=(bufs,k)=>{ const len=Math.ceil(Math.max(...bufs.map((b,i)=>(L[i].start*k)*sr+b.length))), out=player.ctx.createBuffer(1,len,sr);
    bufs.forEach((b,i)=>{ const ch=out.getChannelData(0), src=b.getChannelData(0), o=Math.round(L[i].start*k*sr); for(let j=0;j<src.length;j++) ch[o+j]+=src[j]; }); return out; };
  return [mix(n,1),s?mix(s,f):null];
}
function ensureAudio(){
  if(!LESSON.audio) return Promise.resolve();
  const ready=ensureCtx().then(()=>{
    if(!player.ready){
      const dec=url=>fetch(url).then(r=>{ if(!r.ok) throw new Error('no recording'); return r.arrayBuffer(); }).then(b=>decodeSnd(player.ctx,b));
      if(LESSON.pageAudio) player.ready=pagesAudio(dec).then(([n,s])=>{ player.bufs.n=n; player.bufs.s=s; });   // one recording per slide, laid on ONE timeline at each slide's "start"
      else player.ready=Promise.all([dec(LESSON.audio.normal),dec(LESSON.audio.slow)]).then(([n,s])=>{ player.bufs.n=n; player.bufs.s=s; });
    }
    return player.ready;
  });
  return ready;
}
const factor=()=>rd.slow?1/(LESSON.audio.slowRate||.75):1;
function now(){ return player.run?player.startT+Math.max(0,player.ctx.currentTime-player.startCtx)/factor():player.pos; }
function halt(){ if(player.src){ player.src.onended=null; try{player.src.stop();}catch(e){} player.src=null; } }
async function playFrom(t,stopAt=null,full=stopAt==null,auto=false,quiet=false){
  rd.halted=false; hideHint(); if(typeof vStop==='function') vStop(); halt(); player.run=false; clearTimeout(rd.autoT); rd.auto=auto; rd.stopAt=stopAt; rd.playing=full; rd.full=full; readRail();
  try{ await ensureAudio(); }catch(e){ rd.playing=false; readRail(); if(!quiet&&(LESSON.layout==='poem'||LESSON.pageAudio)) showHint($('#rail .dash.go .rb'),LESSON.pageAudio?'لسه مفيش تسجيل':'لسه مفيش تسجيل للنشيد',60,'norec'+Date.now()); return; }   // an empty recording slot: say so
  const f=factor(), src=player.ctx.createBufferSource(), rate=rd.slow&&!player.bufs.s; src.buffer=rd.slow&&player.bufs.s?player.bufs.s:player.bufs.n; if(rate) src.playbackRate.value=1/f; src.connect(player.ctx.destination);   // rate: no slow recording = the normal one slowed down
  const o=rate?t:t*f, dur=stopAt!=null?Math.max(.05,(stopAt-t)*f):undefined; const lead=.12, at=player.ctx.currentTime+lead; dur!=null?src.start(at,o,rate&&dur!=null?(stopAt-t):dur):src.start(at,o);
  player.src=src; player.run=true; player.startCtx=at; player.startT=t;
  src.onended=()=>{ if(player.src!==src) return; player.src=null; player.run=false; const w=rd.full; player.pos=0; rd.stopAt=null; rd.full=false; endPlay(w); };
  startLoop();
}
function pausePlay(){ rd.auto=false; clearTimeout(rd.autoT); if(!player.run) return; player.pos=now(); halt(); player.run=false; rd.playing=false; cancelAnimationFrame(rd.raf); carDrive(false); }
function stopAll(){ rd.autoGen=(rd.autoGen||0)+1; rd.auto=false; clearTimeout(rd.autoT); halt(); player.run=false; player.pos=0; rd.stopAt=null; rd.playing=false; rd.full=false; cancelAnimationFrame(rd.raf); carDrive(false); }

const trackCar=$('#trackCar'); putCar(trackCar);
let spin=null;
// a lesson with "pages" (each line has "page": 1|2): the reading tab shows one page at a time; its span is where that page's lines are in the recording
const nPages=()=>LESSON&&LESSON.pages>1?LESSON.pages:1;
function pageSpan(){ if(nPages()<2) return [0,LESSON.end]; const ls=LESSON.lines.filter(l=>l.page===rd.page); if(!ls.length) return [0,LESSON.end];
  return [rd.page===1?0:Math.max(0,ls[0].words[0][1]-.15), rd.page===nPages()?LESSON.end:Math.min(ls[ls.length-1].words.slice(-1)[0][2]+.35,((LESSON.lines.find(l=>l.page===rd.page+1)||{words:[[0,1e9]]}).words[0][1])-.2)]; }   // a page never plays into the first word of the next page (its start is fragment-free)
function carAt(t){ if(!LESSON) return; if(LESSON.layout==='explain'&&tab==='read') return carFrac((rd.page-1)/nPages());   // explain pages: the car moves page by page (explainer onBeat), never back to 0
  const [a,b]=pageSpan(), n=nPages(); carFrac(((rd.page-1)+Math.max(0,Math.min(1,(t-a)/(b-a))))/n); }   // progress runs over ALL pages of the lesson, not per page
// p = 0..1 along the header road (reading time in the Lesson tab, words learned in Vocabulary)
function carFrac(p){ p=Math.max(0,Math.min(1,p||0)); const tw=Math.max(0,trackCar.parentElement.clientWidth-trackCar.offsetWidth-52);
  trackCar.style.transform=`translate(${(p*tw).toFixed(1)}px,0)`; }
function carDrive(on){
  if(!anim) return;
  if(on){ if(!spin) spin=G.to('#trackCar .wheel',{rotation:360,transformOrigin:'50% 50%',duration:.45,repeat:-1,ease:'none'}); else spin.play();
    G.to('#trackCar .cb',{y:-2,duration:.18,yoyo:true,repeat:-1,ease:'sine.inOut'}); }
  else { if(spin) spin.pause(); G.killTweensOf('#trackCar .cb'); G.set('#trackCar .cb',{y:0}); }
}
function mark(t){
  let wi=-1; for(let i=0;i<rd.words.length;i++){ const w=rd.words[i]; if(t>=w.s-.03&&t<w.e+.12) wi=i; }   // last match wins: the next word takes over as soon as it starts
  if(wi!==rd.cur){ if(rd.cur>=0&&rd.words[rd.cur]) rd.words[rd.cur].el.classList.remove('reading'); $$('.pfig .pop').forEach(x=>x.classList.remove('pop'));
    if(wi>=0&&rd.words[wi]&&rd.words[wi].pop) rd.words[wi].pop.forEach(id=>$$(`.pfig [data-id="${id}"]`).forEach(x=>x.classList.add('pop')));   // a pointing page with a built figure: the letters being talked about pop
    if(wi>=0&&rd.words[wi]){ const e=rd.words[wi].el; e.classList.add('reading'); storyScroll(e); if(anim) G.fromTo(e,{scale:1.2},{scale:1,duration:.35,ease:'back.out(3)'}); }
    rd.cur=wi; }
  let li=-1; if(LESSON) LESSON.lines.forEach((l,i)=>{ const a=l.words[0][1], b=l.words[l.words.length-1][2]; if(t>=a-.05&&t<b+.25) li=i; });
  if(li!==rd.curLine){ rd.lineEls.forEach((e,i)=>e.classList.toggle('on',i===li)); rd.spotEls.forEach(e=>e&&e.classList.remove('on')); if(rd.spotEls[li]) rd.spotEls[li].classList.add('on'); rd.curLine=li;
    const ln=li>=0&&rd.lineEls[li]; if(ln&&$('.acticon',ln)){ ln.classList.add('acting'); clearTimeout(ln._act); ln._act=setTimeout(()=>ln.classList.remove('acting'),2200); } if(li>=0&&rd.lineEls[li]&&!rd.lineEls[li].closest('.scene.story:not(.poem):not(.point)')) rd.lineEls[li].scrollIntoView({block:'nearest',behavior:'smooth'}); }
  if(rd.full&&t>=0) carAt(t);
}
function loop(){ if(!player.run) return; mark(now()); rd.raf=requestAnimationFrame(loop); }
function startLoop(){ cancelAnimationFrame(rd.raf); carDrive(rd.full); rd.raf=requestAnimationFrame(loop); }
function clearMarks(){ mark(-1); }
function endPlay(full){
  rd.playing=false; cancelAnimationFrame(rd.raf); carDrive(false); setTimeout(()=>{ if(!player.run) clearMarks(); },500); readRail();
  if(full){ if(rd.auto&&rd.page<nPages()) rd.autoT=setTimeout(()=>{ if(rd.auto&&tab==='read') readGo(1,true); },900); else rd.auto=false;
    carAt(pageSpan()[1]); rd.done[rd.page]=1; if(Object.keys(rd.done).length>=nPages()) award(LESSON.id,'read'); setTimeout(()=>{ if(!player.run) carAt(pageSpan()[0]); },4000); }
}

/* ---------- Tabs + rail ---------- */
const stage=$('#stage'), rail=$('#rail'); let tab='read';
const TABAR={Vocab:'كلمات',Q:'أسئلة',Exercise:'هيا نتدرب','Book Questions':'أسئلة الكتاب','Assessment Book':'كتاب التقييمات'}; Object.values(TABDEF).forEach(d=>{ TABAR[d.bar]=d.ar; if(d.part) TABAR[d.part]=d.ar; });   // the bottom tabs in Arabic lessons
const TABS=Object.fromEntries(Object.entries(TABDEF).map(([k,d])=>[k,[d.bar,d.icon]]));
// English AL: the Lesson tab (book parts) and the Booklet tab both run on the questions engine (quiz.js); inQ() = a questions-style sheet is on screen
const isAL=()=>!!(LESSON&&LESSON.type==='al'), rq=()=>isAL()||!!(LESSON&&LESSON.readQuiz), inQ=()=>!(document.getElementById('lesson')||{}).hidden&&(tab==='quiz'||tab==='workbook'||tab==='booklet'||(rq()&&tab==='read')), alSrc=()=>tab==='booklet'?'booklet':tab==='quiz'?'bq':'lesson', qKey=()=>isAL()||tab==='booklet'||tab==='workbook'?tab:'quiz';
const KEYTAB={read:'book',quiz:'book',grammar:'book',booklet:'bk',workbook:'pts'};   // the map-key colour each tab belongs to (Words has none)
function paintTabs(){ $$('.tab').forEach(b=>{ const [l0,ic]=TABS[b.dataset.tab], l=(b.dataset.tab==='read'&&SUBJECT&&/^math/.test(SUBJECT.id)?(SUBJECT.id==='math-ar'?'الدرس':'Lesson'):LESSON&&LESSON.tabLabels&&LESSON.tabLabels[b.dataset.tab])||(b.dataset.tab==='quiz'&&SUBJECT&&/^math/.test(SUBJECT.id)?'Exercise':l0), got=LESSON&&STARS[LESSON.id]&&STARS[LESSON.id][b.dataset.tab];
  b.dataset.book=KEYTAB[b.dataset.tab]||''; b.innerHTML=ICON[ic]+`<span>${(LESSON&&LESSON.tabLabels&&LESSON.tabLabels[b.dataset.tab]?null:tabName(b.dataset.tab))||(isAr()&&TABAR[l]||tr(l))}</span>`+(b.dataset.book?'<i class="kd"></i>':'')+(got?`<span class="st">${STAR(true)}</span>`:''); b.hidden=LESSON&&LESSON.tabs?!LESSON.tabs.includes(b.dataset.tab):['booklet','workbook'].includes(b.dataset.tab)?!hasBook(b.dataset.tab):b.dataset.tab==='grammar'||(b.dataset.tab==='quiz'&&SUBJECT&&SUBJECT.id==='arabic'&&!hasBook('quiz')); b.setAttribute('aria-selected',b.dataset.tab===tab); b.style.order=(isAL()&&LESSON.tabs)?LESSON.tabs.indexOf(b.dataset.tab):''; }); const tb=$('.tabs'); if(tb){ const nt=$$('.tab:not([hidden])').length; tb.classList.toggle('many',nt>3); tb.classList.toggle('many5',nt>4); const on=$('.tab[aria-selected="true"]',tb); if(on) tb.scrollTo({left:on.offsetLeft-tb.clientWidth/2+on.offsetWidth/2,behavior:'auto'}); } }   // optional "tabs": ["read","quiz"] in lesson.json shows only those tabs (Math: explanation + questions, or questions only)
// a default lesson shows Booklet / PTS only when it has that book (its pages in subject.json, or questions of that book)
function hasBook(k){ const m=SUBJECT&&LESSON&&SUBJECT.lessons.find(l=>l.id===LESSON.id); return !!(m&&m.pages&&[].concat(m.pages[k]||[]).length)||!!(qz.sets&&qz.file&&LESSON&&qz.file.includes('/'+(m&&m.folder)+'/')&&qz.all.some(q=>qSrcOf(q.set)===k)); }
function setRail(items){ rail.innerHTML=''; items.forEach(it=>{ const b=el('button','dash '+it.kind+(it.on?' on':'')+(it.icon==='restart'?' ln':''),`<span class="rb${it.kind==='tool'?' tgear':''}">${it.kind==='tool'?toolLabel(LESSON.tool):ICON[it.icon]}</span><span>${it.label}</span>`); b.addEventListener('click',it.click); rail.append(b); }); }
/* ONE listening control for every page (Ahmed 2026-12-10): a single toggle (Listen/Read while quiet, Stop while it plays) + Restart, same two round rail buttons everywhere.
   o={on, label:'Listen'|'Read'|'Continue', play, stop, again, extra:[rail items, e.g. speed / tool]}. Never build these two buttons by hand. */
function listenRail(o){ setRail([ o.on?{kind:'stop',icon:'stop',label:tr('Stop'),click:o.stop}:{kind:'go',icon:'play',label:tr(o.label||'Listen'),click:o.play},
  {kind:'again',icon:'restart',label:tr('Restart'),click:o.again||o.play}, ...(o.extra||[])]); }
function switchTab(t,at){ if(t==='read') rd.slideAuto=true; setLook(t); if(typeof WP!=='undefined'&&WP.saved) wpClose(); stopVoice(); { const r=$('#lmeta .lm-r'); if(r) r.innerHTML=''; } hideHint(); $('#lesson').classList.remove('vtab','qtab','story','poem'); document.body.classList.remove('typing','kb'); tab=t; paintTabs(); lnavPaint(); carAt(0); (t==='booklet'||t==='workbook'||(t==='read'&&rq())||(t==='quiz'&&isAL()))?showQuiz(at):t==='grammar'?showGrammar():t==='read'?showRead():t==='words'&&LESSON.vocab?showWords():t==='quiz'&&typeof showQuiz==='function'?showQuiz(at):showGarage(); if(typeof bookTag==='function') bookTag(); pop('#stage > *',{scale:.85,y:10}); pop('#rail .dash',{x:30,y:0}); if(t==='read') readAuto(); }
$$('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));

// default speed: always normal; a child's own choice per page wins
function pageDefaultSlow(){ return false; }
/* LESSON-TEMPLATE REGISTRY (like QM for questions; the list of names + required data is tools/check/lessons.json, docs/templates.md).
   One entry per lesson/page template: show = draws the page from data, story = true when pages swipe inside the story panel. A new template = a new entry + lessons.json + docs; a lesson only names it ("layout" for the lesson, "pageLayouts"[i] per page) and supplies data. */
const LT={
  letter:{show:()=>showLetter(),story:false}, math:{show:()=>showMathExplain(),story:false}, explain:{show:()=>showExplain(),story:false}, nahw:{show:()=>showNahw(),story:false},
  bubbles:{show:()=>showBubbles(),story:false}, point:{show:()=>showPoint(),story:false}, slide:{show:()=>showStory(),story:true},
  pictures:{show:()=>showPics(),story:false}, poem:{show:()=>showPoem(),story:false}, story:{show:()=>showStory(),story:true}, text:{show:()=>showStory(),story:true}
};
function showRead(){
  { const k=LESSON.id+':'+rd.page; rd.slow=k in rd.pick?rd.pick[k]:pageDefaultSlow(); }
  stage.innerHTML=''; rd.words=[]; rd.lineEls=[]; rd.spotEls=[]; rd.cur=-1; rd.curLine=-1; $('#lesson').classList.remove('story','poem');
  const pl=(LESSON.pageLayouts||[])[rd.page-1];   // optional per page: a name from the LT registry (below)
  if(!pl&&((LESSON.type==='letter'&&typeof showLetter==='function')||(LESSON.type==='math'&&typeof showMathExplain==='function'))) return LT[LESSON.type].show();   // a page with its own layout wins (Math table page 1 + Warm Up / Try slides after it, Ahmed 2026-11-21)
  const m=LT[pl]||LT[LESSON.layout]; return (m?m.show:showStory)();   // stories and dialogs: picture as the background, words on a soft panel (below)
}
// EVERY page of a reading / nasheed lesson reads by itself (Ahmed 2026-11-13): opening the lesson, coming back to the Lesson tab, any new page (one slide or many).
// Only the pages that have their own player (letter chant / cards, math, explain, nahw) start their own sound. whenSound (core.js) waits for the first tap if the browser has not allowed sound yet.
const OWNPLAYER=()=>isAL()||LESSON.type==='letter'||LESSON.type==='math'||['explain','nahw'].includes(LESSON.layout);
function readAuto(){ if(!LESSON||!LESSON.audio||OWNPLAYER()) return; const id=LESSON.id, pg=rd.page, g=rd.autoGen=(rd.autoGen||0)+1;
  whenSound(()=>setTimeout(()=>{ if(!LESSON||LESSON.id!==id||tab!=='read'||rd.page!==pg||rd.autoGen!==g||rd.playing||player.run||$('#lesson').hidden||!$('.scene')) return;
    if(nPages()>1&&!LESSON.lines.some(l=>l.page===rd.page)) return; const [ps,pe]=pageSpan(); playFrom(ps,pe,true,true,true); },350)); }
// pages of one lesson: a swipe / drag left or right, the dots above the tabs, or a dot tap. A new page ALWAYS starts reading by itself (Marwa 2026-11-01).
const isStoryPage=p=>{ const m=LT[(LESSON.pageLayouts||[])[p-1]]||LT[LESSON.layout]||LT[LESSON.type]; return !m||m.story; };
function readGo(d,auto){ const np=nPages(), to=rd.page+d; if(to<1||to>np) return; rd.slideAuto=!!auto;   /* the child's own move (swipe, dot, arrows) ends the automatic run of slides; the automatic run itself keeps it */ if($('.scene.story:not(.point)')&&isStoryPage(to)) return storyGo(d,auto);
  if(!auto) stopVoice(); clearMarks(); rd.page=to; lnavPaint(); showRead(); carAt(pageSpan()[0]);
  if(LESSON.lines.some(l=>l.page===rd.page)){ const [ps,pe]=pageSpan(); playFrom(ps,pe,true,!!auto); } }   // a new page ALWAYS starts reading by itself (Marwa 2026-11-01, Ahmed 2026-11-13: even after a Stop); the child's own move reads that page only, the automatic run goes on to the next
function readPager(){}   // swipe itself = the shared pager in book.js

/* ---------- STORY / DIALOG lessons (the default Lesson tab) ----------
   The lesson picture is the BACKGROUND of the whole content area (under the side buttons too); the words sit on a soft light panel at the bottom.
   One picture for all pages = only the text slides; a picture per page = the text slides and the picture fades out / in.
   Opening the lesson starts the reading by itself and, when a page ends, goes to the next page and reads it (rd.auto). ANY touch of the sound
   (pause, restart, speed, a word or line, another page, another tab) stops the sound and the automatic run (stopAll clears rd.auto). */
// a lesson may give a second drawing of the same picture for TALL (portrait) screens: lesson.json "pictureTall" / "pagePicturesTall"
const tallScreen=()=>innerHeight>innerWidth;
// where the picture sits behind the story card (the text panel covers its bottom): lesson.json "picturePos" / "picturePosTall" = CSS background-position, e.g. "50% 100%" keeps the faces above the text
const storyPos=bg=>{ bg.style.backgroundPosition=(tallScreen()&&LESSON.picturePosTall)||LESSON.picturePos||''; };
/* READING PICTURE = THE WHOLE PICTURE (Ahmed 2026-12-03): the frame takes the picture's own shape, so nothing is cut (people's heads were cut in portrait).
   Portrait: picture centred above the text card, as big as the room allows. Landscape: the picture column is at most ~45% and only as wide as the
   picture needs; the text column gets all the rest (more room for the long text). */
function storyFrame(bg){ const sc=bg&&bg.closest('.scene.story:not(.poem):not(.point)'); if(!sc) return; const u=bg.dataset.u, im=new Image();
  im.onload=()=>{ if(bg.dataset.u!==u||!bg.isConnected) return; const ar=im.naturalWidth/im.naturalHeight; if(!ar) return;
    const fit=()=>{ Object.assign(bg.style,{width:'',height:'',flex:'',alignSelf:'',justifySelf:''}); sc.style.gridTemplateColumns=''; sc.style.justifyContent='';
    const land=matchMedia('(min-aspect-ratio:5/4)').matches, r=bg.getBoundingClientRect(); if(!r.width||!r.height) return;
    let w=r.width, h=w/ar; if(h>r.height){ h=r.height; w=h*ar; }
    bg.style.backgroundPosition='center';
    if(land){ sc.style.gridTemplateColumns=`${Math.floor(w)}px minmax(0,1fr)`; Object.assign(bg.style,{height:h+'px',alignSelf:'center'}); }
    else { Object.assign(bg.style,{flex:'none',width:w+'px',height:h+'px',alignSelf:'center'}); sc.style.justifyContent='center'; }
    }; fit(); if(typeof fitStory==='function') fitStory(); fit();   // twice: the text card settles its 3 lines after the first sizing
    const bd=$('.sbadge',sc); if(bd){ const R=bg.getBoundingClientRect(), S=sc.getBoundingClientRect(); Object.assign(bd.style,{top:(R.top-S.top+8)+'px',left:(R.left-S.left+8)+'px',right:'auto'}); } };   // page number on the picture's corner
  im.src=u; }
const storyBg=p=>(tallScreen()&&((LESSON.pagePicturesTall&&LESSON.pagePicturesTall[p-1])||LESSON.pictureTall))||(LESSON.pagePictures&&LESSON.pagePictures[p-1])||LESSON.picture||LESSON.scene;
const readBg=p=>(LESSON.pagePictures&&LESSON.pagePictures[p-1])||LESSON.picture||LESSON.scene||storyBg(p);   // reading card: the WHOLE wide picture in both directions (Ahmed 2026-12-03), the tall crop cut people
const cssUrl=u=>`url("${new URL(u,location.href).href}")`;
function storyText(){
  const np=nPages(), inn=el('div','in'), ul=el('ul','lines');
  if(LESSON.titleWords&&rd.page===1){ const tk=el('p','stitle'); LESSON.titleWords.forEach(([w,s,e])=>{ const sp=el('span','w',w); rd.words.push({el:sp,s,e}); sp.addEventListener('click',ev=>{ ev.stopPropagation(); playFrom(Math.max(0,s-.04),e+.06); }); tk.append(sp,' '); }); inn.append(tk); }   // a title that is spoken in the recording stays (it lights up); the "Listen to the story" sentence is gone
  LESSON.lines.forEach((l,li)=>{
    if(np>1&&l.page!==rd.page) return;
    const row=el('li','line'), txt=el('span','txt'); if(l.color) txt.style.color=l.color;
    if(l.who){ const who=el('span','who',l.who+':'); who.style.color=(LESSON.speakers||{})[l.who]||OL; if(l.color) who.style.color=l.color; row.append(who); }
    l.words.forEach(([w,s,e,pop])=>{ const sp=el('span','w',w); rd.words.push({el:sp,s,e,pop}); sp.addEventListener('click',ev=>{ ev.stopPropagation(); playFrom(Math.max(0,s-.04),e+.06); }); txt.append(sp,' '); });
    if(l.act){ const ac=el('span','act',l.act), ic=actIcon(l.act); if(ic) ac.append(ic); txt.append(ac); }
    row.addEventListener('click',()=>playLine(li)); row.append(txt); ul.append(row); rd.lineEls[li]=row;
  });
  inn.append(ul); return inn;
}
// ONE text size for the whole lesson (Marwa 2026-11-05): the biggest size (CSS token) at which EVERY page of the lesson fits its panel; every page uses it
// plain story card (Marwa 2026-11-06): the text panel shows ONLY 3 lines (more room for the picture); the text slides up when the reading reaches the hidden lines (mark -> storyScroll)
function fitStory3(note,inn){ note.style.height=''; inn.style.fontSize=''; const full=note.clientHeight, cs=getComputedStyle(inn); if(!full) return;
  const pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom); let fs=parseFloat(cs.fontSize), h, pitch=()=>{ const tops=[...new Set($$('.w',inn).map(w=>Math.round(w.getBoundingClientRect().top)))].sort((a,b)=>a-b); const nx=tops.find(t=>t-tops[0]>.8*fs); return nx!=null?nx-tops[0]:1.65*fs; };
  const calc=()=>{ inn.style.fontSize=fs+'px'; h=3*pitch()+parseFloat(getComputedStyle(inn).paddingTop)-.1*fs; };   // the REAL distance between two lines (Arabic marks make a line taller than 1.65em)
  calc(); for(let i=0;i<60&&h>full&&fs>12;i++){ fs-=.5; calc(); }
  $$('.in',note).forEach(x=>x.style.fontSize=fs+'px'); { const body=[...inn.children].reduce((s,c)=>s+c.getBoundingClientRect().height,0)+parseFloat(getComputedStyle(inn).paddingTop)+.35*fs; note.style.height=Math.min(h,full,Math.max(body,1.4*fs))+'px'; }   // fewer than 3 lines = the panel is only as tall as its text
  const cw=rd.cur>=0&&rd.words[rd.cur]; if(cw) storyScroll(cw.el,true); else $$('.in',note).forEach(x=>{ x.scrollTop=0; }); }   // after a re-fit the text sits on a whole line again
function storyScroll(e,force){ const inn=e&&e.closest&&e.closest('.scene.story:not(.poem):not(.point) .in, .scene.point.slide .in'); if(!inn) return false;
  const r=e.getBoundingClientRect(), b=inn.getBoundingClientRect(), cs=getComputedStyle(inn), pt=parseFloat(cs.paddingTop), pb=parseFloat(cs.paddingBottom);
  if(force||r.bottom>b.bottom-pb+1||r.top<b.top+pt-1) inn.scrollTo({top:inn.scrollTop+(r.top-b.top)-pt,behavior:force||!anim?'auto':'smooth'}); return true; }
function fitStory(){ const note=$('.scene.story:not(.poem) .note'), inn=note&&$('.in:last-child',note); if(!inn||!note.clientHeight&&!note.style.height) return;
  if(note.closest('.scene.point.slide')){ inn.style.fontSize=''; note.style.maxHeight=''; let fs=parseFloat(getComputedStyle(inn).fontSize); for(let i=0;i<80&&inn.scrollHeight>note.clientHeight+1&&fs>11;i++){ fs-=.5; inn.style.fontSize=fs+'px'; } return; }   // slide card: the panel grows up to 48% of the picture, then the text shrinks to fit (long segments)
  if(note.closest('.scene.story:not(.poem):not(.point)')&&!matchMedia('(min-aspect-ratio:5/4)').matches) return fitStory3(note,inn);   // portrait: 3 lines; landscape: the text column fits the whole page
  if(note.style.height) note.style.height='';
  if(note.closest('.scene.story:not(.poem):not(.point)')){ $$('.in',note).forEach(x=>{ x.style.fontSize=''; }); const cw=rd.cur>=0&&rd.words[rd.cur]; if(cw) storyScroll(cw.el,true); else $$('.in',note).forEach(x=>{ x.scrollTop=0; }); return; }   // landscape (Marwa 2026-11-08): BIG text in the right column, it scrolls and follows the read word (same as portrait), nothing is shrunk to fit a whole page
  const key=LESSON.id+':'+note.clientWidth+'x'+note.clientHeight;
  if(fitStory.key!==key){ inn.style.fontSize=''; let fs=parseFloat(getComputedStyle(inn).fontSize); const sv=[rd.page,rd.words,rd.lineEls], np=nPages();
    for(let p=1;p<=np;p++){ if(np>1&&!LESSON.lines.some(l=>l.page===p)) continue; rd.page=p; rd.words=[]; rd.lineEls=[];
      const t=storyText(); t.style.visibility='hidden'; t.style.fontSize=fs+'px'; note.append(t);
      for(let i=0;i<60&&t.scrollHeight>t.clientHeight+1&&fs>12;i++){ fs-=.5; t.style.fontSize=fs+'px'; } t.remove(); }
    [rd.page,rd.words,rd.lineEls]=sv; fitStory.key=key; fitStory.fs=fs; }
  $$('.in',note).forEach(x=>x.style.fontSize=fitStory.fs+'px'); }
function showStory(){
  $('#lesson').classList.add('story');
  const scene=el('div','scene story'), bg=el('div','sbg'), note=el('div','note');
  scene.setAttribute('role','img'); scene.setAttribute('aria-label',LESSON.sceneAlt||'');
  bg.style.backgroundImage=cssUrl(readBg(rd.page)); bg.dataset.u=readBg(rd.page); storyPos(bg);
  note.append(storyText()); scene.append(bg,note); if(nPages()>1) scene.append(el('span','sbadge',num(rd.page))); stage.append(scene); storyFrame(bg);   // the page number badge of the story card
  const pre=new Set([LESSON.pictureTall,...(LESSON.pagePicturesTall||[])].filter(Boolean)); for(let p=1;p<=nPages();p++) pre.add(storyBg(p)); preloadImgs([...pre]);
  fitStory(); fitTitle();
  readRail(); if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
}
/* "point" page (a picture the words point at, RULES.md "Pointing page"): the WHOLE picture sits on top, uncropped; the words below it.
   While a sentence is read, a circle is drawn on the thing it talks about. Data: lesson.json "pageLayouts":[..,"point",..], the picture = LESSON.pagePictures[page-1] || picture || scene,
   and per line (optional) "mark": {x,y,w,h} or a list of them = centre and size in % of the picture (h left out = a round circle of width w). A line with no mark draws no circle. */
function pointFigure(f){
  const w=el('div','pfx'); if(f.formula){ const r=el('div','pfx-f'); f.formula.forEach(x=>{ const b=el('span',x.img?'pfx-p pfx-i':x.id?'pfx-p':'pfx-o',x.img?'':x.t); if(x.img){ const im=el('img'); im.src=x.img; im.alt=''; im.draggable=false; b.append(im); } if(x.id) b.dataset.id=x.id; r.append(b); }); w.append(r); }
  if(f.word){ const r=el('div','pfx-w'); { const gs=glyphs(f.word); gs.forEach((g,i)=>{ const b=el('span','pfx-g',(typeof qxJz==='function'?qxJz(gs,i):g)); b.dataset.id='g'+i; r.append(b); }); } w.append(r); }
  return w; }
function showPoint(){
  $('#lesson').classList.add('story');
  const scene=el('div','scene story point'+(((LESSON.pageLayouts||[])[rd.page-1]==='slide')?' slide':'')), fig=el('div','pfig'), box=el('div','pbox'), img=el('img'), note=el('div','note'), u=storyBg(rd.page);
  scene.setAttribute('role','img'); scene.setAttribute('aria-label',LESSON.sceneAlt||'');
  img.alt=''; img.draggable=false; img.src=new URL(u,location.href).href;
  const ar=()=>{ if(img.naturalWidth) box.style.setProperty('--ar',img.naturalWidth+'/'+img.naturalHeight); }; img.addEventListener('load',ar); ar();
  if(LESSON.figure){ box.classList.add('figbox'); box.style.removeProperty('--ar'); box.append(pointFigure(LESSON.figure)); } else box.append(img);   // figure = built from text (no picture): {formula:[{t,id?}], word}; its letters have ids g0,g1.. and pop while read
  if(scene.classList.contains('slide')){ const card=el('div','scard'); card.style.setProperty('--ar',box.style.getPropertyValue('--ar')||'1.4'); img.addEventListener('load',()=>card.style.setProperty('--ar',img.naturalWidth+'/'+img.naturalHeight)); card.append(box,note,el('span','sbadge',num(rd.page))); fig.append(card); note.append(storyText()); scene.append(fig); stage.append(scene); note.style.visibility='hidden'; const fit=(force)=>requestAnimationFrame(()=>{ fitSlideNote(note); if(force===true||img.complete) note.style.visibility=''; }); fit(); img.addEventListener('load',fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit); setTimeout(()=>fit(true),700); }   // the text shows ONCE, only after the picture is in and the size fitted (no flash of text that then re-sizes)   // slide = the book's card: picture in its frame, the sentence on a light panel over its bottom edge
  else { fig.append(box);
  note.append(storyText()); scene.append(fig,note); stage.append(scene); }
  LESSON.lines.forEach((l,li)=>{ if(!l.mark||(LESSON.pages>1&&l.page!==rd.page)) return;
    const g=el('div','pmg'); [].concat(l.mark).forEach(m=>{ const c=el('i','pmk'); c.style.cssText=`left:${m.x}%;top:${m.y}%;width:${m.w}%;`+(m.h?`height:${m.h}%;aspect-ratio:auto`:''); g.append(c); });
    box.append(g); rd.spotEls[li]=g; });
  fitStory(); fitTitle();
  readRail(); if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
}
/* NASHEED page (layout "poem", RULES.md "Nasheed page"): the book page is the background (poem and QR box already removed from the picture), the poem is LIVE text
   placed where the book prints it. Data: lesson.json "layout":"poem", "poem":{ "ar":[w,h] (only the page's width:height RATIO), "bg":colour round the page, "size":font size in % of the page width,
   "base":baseline shift in em, "lines":[ {"y": baseline in % of the page height, "parts":[ {"r":right edge in % of the page width,"l":left edge in %,"n":words} ... ] } ]  (ALL relative: no pixel in lesson data) } and "lines"[i].words as in any lesson
   (a word may hold ONE or more "ـ" = where the book stretches it). The stretch is re-built here so every half-line is exactly as wide as in the book. */
function showPoem(){
  const P=LESSON.poem, [W,H]=P.ar, scene=el('div','scene story poem'), pg=el('div','pg');
  $('#lesson').classList.add('story','poem');
  scene.setAttribute('role','img'); scene.setAttribute('aria-label',LESSON.sceneAlt||'');
  scene.style.setProperty('--poem-bg',P.bg||'#e5f3f6'); pg.style.setProperty('--ar',W+'/'+H); pg.style.setProperty('--arn',W/H);
  pg.style.setProperty('--fs',P.size||5); pg.style.setProperty('--base',(P.base==null?.62:P.base)+'em'); pg.style.backgroundImage=cssUrl(storyBg(1));
  LESSON.lines.forEach((l,li)=>{
    const row=el('div','pline'), cfg=P.lines[li]; let wi=0;
    row.style.top=cfg.y+'%'; row.addEventListener('click',()=>playLine(li)); rd.lineEls[li]=row;
    cfg.parts.forEach(pt=>{
      const h=el('span','ph'); h.style.right=(100-pt.r)+'%'; h.dataset.tw=(pt.r-pt.l).toFixed(3);
      l.words.slice(wi,wi+pt.n).forEach(([w,s,e,pop],k)=>{ const sp=el('span','w'); sp.dataset.t=w; sp.textContent=w; rd.words.push({el:sp,s,e,pop});
        sp.addEventListener('click',ev=>{ ev.stopPropagation(); playFrom(Math.max(0,s-.04),e+.06); }); if(k) h.append(' '); h.append(sp); });
      wi+=pt.n; row.append(h);
    });
    pg.append(row);
  });
  scene.append(pg); stage.append(scene);
  fitPoem(); fitTitle();
  readRail(); if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
}
// the stretch ("ـ") of each half-line: as many as make it exactly as wide as the book's (binary search on the total, spread over the stretched words by their book weights)
function fitPoem(){
  const pg=$('.scene.poem .pg'); if(!pg) return; const full=pg.getBoundingClientRect().width; if(!full) return;
  $$('.ph',pg).forEach(h=>{
    const ws=$$('.w',h).map(w=>({w,p:w.dataset.t.split(/(ـ+)/)})), runs=[]; ws.forEach(x=>x.p.forEach((t,i)=>{ if(i%2) runs.push({x,i,wt:t.length}); }));
    h.style.width=''; if(!runs.length) return;
    const target=parseFloat(h.dataset.tw)/100*full, tot=runs.reduce((a,r)=>a+r.wt,0);
    const set=T=>{ runs.forEach(r=>{ r.x.p[r.i]='ـ'.repeat(Math.max(1,Math.round(T*r.wt/tot))); }); ws.forEach(x=>{ x.w.textContent=x.p.join(''); }); return h.getBoundingClientRect().width; };
    let lo=runs.length, hi=300; while(lo<hi){ const m=(lo+hi+1)>>1; if(set(m)<=target) lo=m; else hi=m-1; } set(lo); h.style.width=h.dataset.tw+'%';   // the last few pixels go into the gaps between the words
  });
}
// d = +1 next / -1 previous. auto = the run that goes by itself (the sound just ended): it reads the new page too
function storyGo(d,auto){
  const to=rd.page+d; if(to<1||to>nPages()) return; rd.slideAuto=!!auto;
  const scene=$('.scene.story'); if(!scene) return;
  if(!auto) stopVoice();   // the child's own move: sound off, no automatic run
  clearMarks(); rd.page=to; rd.words=[]; rd.lineEls=[]; rd.spotEls=[]; rd.cur=-1; rd.curLine=-1;
  { const k=LESSON.id+':'+rd.page; rd.slow=k in rd.pick?rd.pick[k]:pageDefaultSlow(); }
  lnavPaint(); carAt(pageSpan()[0]); if(typeof bookTag==='function') bookTag();
  { const bd=$('.sbadge',scene); if(bd) bd.textContent=num(rd.page); }
  const note=$('.note',scene), old=$('.in',note), nin=storyText(), bg=$('.sbg',scene), u=readBg(rd.page);
  note.append(nin); fitStory();
  if(anim){
    G.killTweensOf([old,nin]);
    G.fromTo(nin,{x:d*60,opacity:0},{x:0,opacity:1,duration:.32,ease:'power2.out',clearProps:'transform,opacity'});
    if(old) G.to(old,{x:-d*60,opacity:0,duration:.28,ease:'power2.in',onComplete:()=>old.remove()});
  } else if(old) old.remove();
  if(bg.dataset.u!==u){   // another picture: fade the old one out, the new one in
    bg.dataset.u=u;
    if(anim){ G.killTweensOf(bg); G.timeline().to(bg,{opacity:0,duration:.22,ease:'power1.in'}).call(()=>{ bg.style.backgroundImage=cssUrl(u); storyFrame(bg); }).to(bg,{opacity:1,duration:.3,ease:'power1.out',clearProps:'opacity'}); }
    else { bg.style.backgroundImage=cssUrl(u); storyFrame(bg); }
  }
  readRail();
  if(LESSON.lines.some(l=>l.page===rd.page)){ const [ps,pe]=pageSpan(); playFrom(ps,pe,true,!!auto); }   // same rule: every new page reads by itself
}
// swipe / drag left or right = ONE shared pager in book.js (whole page area); no per-screen swipe code
// the unit / lesson / name line is ONE line always: the letters shrink until it fits
function fitTitle(){ const h=$('#lessonTitle'), box=h&&h.parentElement; if(!h||!box||!box.offsetWidth) return; h.style.fontSize=''; let fs=parseFloat(getComputedStyle(h).fontSize);
  for(let i=0;i<40&&h.scrollWidth>box.clientWidth+1&&fs>7;i++){ fs-=.5; h.style.fontSize=fs+'px'; } }
addEventListener('resize',()=>{ clearTimeout(fitTitle.t); fitTitle.t=setTimeout(()=>{ fitTitle(); if($('.scene.story')) fitStory(); const bg=$('.scene.story .sbg'); if(bg&&LESSON&&bg.dataset.u!==readBg(rd.page)){ bg.dataset.u=readBg(rd.page); bg.style.backgroundImage=cssUrl(bg.dataset.u); } if(bg&&LESSON){ storyPos(bg); storyFrame(bg); } },150); });   // turned the tablet: the tall / wide drawing
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ fitTitle(); fitStory(); if(typeof fitPoem==='function') fitPoem(); });
// "layout": "pictures" (Lesson 2): no text card; each line is a picture ("pic") spread over the stage at "pos" [x, y] % (its centre),
// its word written under it. The word being read is marked as usual and its picture pops up a little; tapping the word (or the picture) reads it.
function showPics(){
  const scene=el('div','scene pics'+(LESSON.pkWrap?' wrap':'')), area=el('div','pkarea'), np=nPages();
  scene.append(el('p','task',STAR(true)+((LESSON.pageTasks&&LESSON.pageTasks[rd.page-1])||LESSON.task)), area);
  // ONE even layout for every word-reading page (Marwa 2026-11-01): the pictures are spread in equal cells (columns x rows chosen from how many there are),
  // never placed by hand per lesson, so no big empty parts next to crowded ones. P = tall screen, L = wide screen.
  // a page with sentences under the pictures ("more" lines): on a tall screen ONE column, each row = picture | its sentences (cells were too narrow, text fell on the next picture)
  const sents=LESSON.lines.some(l=>l.more&&(np<=1||l.page===rd.page)); if(sents) area.classList.add('sents');
  const cnt=LESSON.lines.filter(l=>!l.more&&(np<=1||l.page===rd.page)).length||1, cP=cnt<=2||sents?1:2, cL=cnt<=3?cnt:4;
  area.style.cssText=`--pcP:${cP};--prP:${Math.ceil(cnt/cP)};--pcL:${cL};--prL:${Math.ceil(cnt/cL)}`;
  LESSON.lines.forEach((l,li)=>{
    if(np>1&&l.page!==rd.page) return;
    // tall pictures (the teacher) are made a bit taller, so all look about the same size
    if(l.more){ const prev=area.lastElementChild, row=el('span','txt'); l.words.forEach(([w,s,e],k)=>{ const sp=el('span','w',w); rd.words.push({el:sp,s,e}); sp.addEventListener('click',()=>playFrom(Math.max(0,s-.04),e+.06)); row.append(sp); if(k<l.words.length-1) row.append(' '); });
      row.prepend(lineSay(li)); row.addEventListener('click',ev=>{ if(ev.target===row) playLine(li); }); prev.append(row); prev.classList.add('sent'); rd.lineEls[li]=row; return; }   // "more": true = another sentence under the previous picture
    const it=el('div','pk'), pic=el('button','pkpic',`<img src="${l.pic}" alt="">`), txt=el('span','txt');
    // (no hand-placed position any more: lesson.json "pos"/"posP" are ignored, the cells decide)
    if(l.mw) it.style.setProperty('--mw',l.mw+'cqw');   // optional per line: "k" = size factor, "mw" = widest it may be (% of the stage)
    pic.setAttribute('aria-label','Listen: '+l.words.map(w=>w[0]).join(' ')); pic.addEventListener('click',()=>playLine(li));
    l.words.forEach(([w,s,e],k)=>{ const sp=el('span','w',w); rd.words.push({el:sp,s,e}); sp.addEventListener('click',()=>playFrom(Math.max(0,s-.04),e+.06)); txt.append(sp); if(k<l.words.length-1) txt.append(' '); });
    if(sents) txt.prepend(lineSay(li));   // a cell with sentences: every line has its own speaker
    it.append(pic,txt); area.append(it); rd.lineEls[li]=it;
  });
  readPager(scene);
  stage.append(scene); fitPk(); $$('img',area).forEach(im=>{ if(!im.complete) im.addEventListener('load',()=>setTimeout(fitPk,30),{once:true}); }); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitPk); setTimeout(fitPk,700);   // again once the word pens are on the words (they make words a bit wider)
  readRail(); if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
}
/* every cell keeps its picture AND its sentences inside it (Marwa 2026-11-04, Shapes and Colors page 3 was all on top of each other): the text of the page
   shrinks together (one size for the whole page) until no cell spills over. Any screen, any lesson; no per-lesson sizes. */
function fitPk(){ requestAnimationFrame(()=>{ const ar=$('.scene.pics .pkarea'); if(!ar) return; const ts=$$('.pk .txt',ar), pks=$$('.pk',ar); if(!ts.length) return; if(ar.classList.contains('sents')&&matchMedia('(max-aspect-ratio:5/4)').matches) return;   // tall screen, sentences: big text, the page scrolls (never shrinks / clips)
  ts.forEach(t=>t.style.fontSize=''); let fs=parseFloat(getComputedStyle(ts[0]).fontSize);
  const over=()=>pks.some(p=>p.scrollHeight>p.clientHeight+1||[...p.children].some(c=>c.scrollWidth>p.clientWidth+1));
  if(!over()) return; let lo=8, hi=fs; const set=v=>ts.forEach(t=>t.style.fontSize=v+'px');
  for(let k=0;k<12;k++){ const m=(lo+hi)/2; set(m); if(over()) hi=m; else lo=m; } set(Math.floor(lo)); }); }   // the biggest size that fits
addEventListener('resize',()=>{ clearTimeout(fitPk.t); fitPk.t=setTimeout(fitPk,160); });
// "bubbles" page (a book page with speech bubbles over a picture): LESSON.bk[page] = { img, ar:[wide screen, tall screen],
//   pic:{l:[x,y,w],p:[x,y,w]}, bubs:[{ l:[x,y,w,font], p:[x,y,w,font], tail:[% along the bottom, length in em], round }] } (l = wide screen, p = tall one;
//   x, w in % of the canvas width, y in % of its height, font in % of its width). A line says which bubble it is in ("bub"); tapping a sentence or a word reads it.
function showBubbles(){
  const cfg=LESSON.bk[rd.page], np=nPages(), scene=el('div','scene pics bub'), wrap=el('div','bkwrap'), cv=el('div','bk');
  const S=(e,k,v)=>e.style.setProperty(k,v), two=(e,k,a,i)=>{ S(e,'--l'+k,a.l[i]+(i<3?'%':'')); S(e,'--p'+k,a.p[i]+(i<3?'%':'')); };
  S(cv,'--ar',cfg.ar[0]); S(cv,'--arP',cfg.ar[1]);
  scene.append(el('p','task',STAR(true)+((LESSON.pageTasks&&LESSON.pageTasks[rd.page-1])||LESSON.task)),wrap); wrap.append(cv);
  const im=el('img','bkpic'); im.src=cfg.img; im.alt=''; ['x','y','w'].forEach((k,i)=>two(im,k,cfg.pic,i)); cv.append(im);
  const bs=cfg.bubs.map(b=>{ const d=el('div','bkb'+(b.round?' round':'')); ['x','y','w','f'].forEach((k,i)=>two(d,k,b,i)); S(d,'--tx',(b.tail?b.tail[0]:50)+'%'); S(d,'--tl',(b.tail?b.tail[1]:.9)+'em'); cv.append(d); return d; });
  LESSON.lines.forEach((l,li)=>{
    if(np>1&&l.page!==rd.page) return;
    const row=el('p','bks'); l.words.forEach(([w,s,e],k)=>{ const sp=el('span','w',w); rd.words.push({el:sp,s,e}); sp.addEventListener('click',ev=>{ ev.stopPropagation(); playFrom(Math.max(0,s-.04),e+.06); }); row.append(sp); if(k<l.words.length-1) row.append(' '); });
    row.prepend(lineSay(li)); row.addEventListener('click',()=>playLine(li)); bs[l.bub||0].append(row); rd.lineEls[li]=row;
  });
  readPager(scene);
  stage.append(scene);
  readRail(); if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
}
// a stage direction like "(They shake hands)" gets a little moving picture beside it; it plays while that line is read
const ACT_ICONS=[[/shake hands/i,`<svg viewBox="0 13 80 40" aria-hidden="true"><g class="hs" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M3 47L15 30L27 38L17 51Z" fill="#4A90E2"/><path d="M77 47L65 30L53 38L63 51Z" fill="#E8457A"/>
  <path d="M15 30C21 21 31 18 41 21L49 25C51 30 46 36 38 38L27 38Z" fill="#F7C99A"/>
  <path d="M65 30C59 22 50 18 42 19C37 20 34 23 35 26C36 28 39 28 42 27L46 26L53 38Z" fill="#E9A96E"/>
  <path d="M42 27C38 29 33 31 30 30M44 31C40 33 35 35 31 34M46 35C42 37 38 38 34 38" fill="none" stroke-width="2.2"/>
  <path d="M35 26C33 22 36 17 40 17C44 17 45 20 43 23" fill="#F7C99A"/></g></svg>`]];
function actIcon(text){ const f=ACT_ICONS.find(([re])=>re.test(text)); if(!f) return null; const s=el('span','acticon',f[1]); return s; }
// ONE small speaker beside a line (Ahmed 2026-12-18): a child can hear that line alone; used by every sentence-line lesson page (pictures + sentences, speech bubbles)
function lineSay(li){ const b=el('button','qsay lsay',typeof SAY_LN==='string'?SAY_LN:ICON.sound); b.type='button'; b.setAttribute('aria-label','Listen to this line'); b.addEventListener('click',e=>{ e.stopPropagation(); playLine(li); }); return b; }
function playLine(li){ const l=LESSON.lines[li]; playFrom(Math.max(0,l.words[0][1]-.05),l.words[l.words.length-1][2]+.15); }
/* story pages: the text panel starts BELOW the whole button column (RULES.md, story page). --rail-h = height of the rail */
function railH(){ const r=$('#rail'),l=$('#lesson'); if(r&&l) l.style.setProperty('--rail-h',(((c=>c?c.offsetTop+c.offsetHeight:0)(r.lastElementChild))||0)+'px'); if($('.scene.story .in')) fitStory(); }   // the panel's room changed: fit the text again
addEventListener('resize',()=>setTimeout(railH,60));
function readRail(){ setTimeout(railH,0); 
  if(tab!=='read') return; const [ps,pe]=pageSpan(), res=!player.run&&player.pos>ps+.2, part=()=>rd.stopAt!=null&&!rd.full;
  const on=rd.playing||player.run;   // ONE button: Read while it is quiet, Stop while it reads; a tap toggles
  listenRail({on,label:res?'Continue':'Read',
    stop:()=>{ if(part()){ stopAll(); clearMarks(); } else pausePlay(); rd.halted=true; readRail(); },
    play:()=>playFrom(res?player.pos:ps,pe,true,rd.page<nPages()),
    again:()=>playFrom(ps,pe,true,rd.page<nPages()),
    extra:[{kind:'speed',icon:rd.slow?'slow':'fast',label:tr(rd.slow?'Slow':'Normal'),click:()=>{ const was=player.run&&!part(), t=now(); if(was){ halt(); player.run=false; } rd.slow=!rd.slow; rd.pick[LESSON.id+':'+rd.page]=rd.slow; if(was) playFrom(t,pe,true); else readRail(); }}]});
}

function showGarage(){
  stage.innerHTML='';
  const g=el('div','garage',`<div><span class="car"></span><p class="outline">${tr('Coming soon!')}</p><span>${COURSE.hints.garage}</span></div>`);
  putCar(g.querySelector('.car'),'sad'); stage.append(g); setRail([]);
}

// the tab bar is a slider: a finger scrolls it, the mouse drags it
(function(){ const tb=$('.tabs'); let dn=null;
  tb.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse') dn={x:e.clientX,l:tb.scrollLeft,m:false}; });
  addEventListener('pointermove',e=>{ if(dn){ const dx=e.clientX-dn.x; if(Math.abs(dx)>5) dn.m=true; if(dn.m) tb.scrollLeft=dn.l-dx; } });
  addEventListener('pointerup',()=>{ if(dn&&dn.m) tb.addEventListener('click',e=>{ e.stopPropagation(); e.preventDefault(); },{capture:true,once:true}); dn=null; });
})();

// a new word of the lesson (its Vocabulary list) inside the reading text gets its own colour
function markNewWords(){
  if(!LESSON||!LESSON.vocab) return; const set=new Set(LESSON.vocab.map(v=>String(v.word).toLowerCase().replace(/[^\p{L}\p{N}' ]/gu,'').trim()).filter(Boolean));
  $$('#stage .w').filter(w=>!w.closest('.lchant')).forEach(w=>{ const t=w.textContent.toLowerCase().replace(/[^\p{L}\p{N}']/gu,''); w.classList.toggle('nw',!!t&&set.has(t)); });
}
{ const _sr=showRead; showRead=function(){ const r=_sr.apply(this,arguments); try{ markNewWords(); }catch(e){} return r; }; }

function fitSlideNote(note){ if(!note.isConnected) return; const inn=$('.in',note)||note, card=note.closest('.scard'); if(!card) return;
  // slide card = the same as the plain story card (Marwa 2026-11-08): ONLY 3 lines show, in the BIG story size; the text slides up when the reading reaches the hidden lines (storyScroll)
  const sp=(k,v)=>note.style.setProperty(k,v,'important'); inn.style.fontSize=''; sp('height','auto'); sp('max-height','none'); sp('min-height','0'); inn.scrollTop=0;
  const cw=card.clientWidth; if(!cw) return; const pbx=$('.pbox',card), fg=card.closest('.pfig'), port=!matchMedia('(min-aspect-ratio:5/4)').matches, maxH=port&&pbx&&fg?Math.max(60,fg.clientHeight-pbx.offsetHeight-12):card.clientHeight*.5; let fs=cw*.074, h=0;   // portrait: the room UNDER the picture; landscape: half of the card
  const calc=()=>{ inn.style.fontSize=fs+'px'; inn.style.height='auto'; inn.style.overflow='visible'; inn.style.display='block'; inn.style.paddingTop=inn.style.paddingBottom='.3em'; const full=inn.scrollHeight, top=inn.getBoundingClientRect().top;
    const tops=[...new Set($$('.w',inn).map(w=>Math.round(w.getBoundingClientRect().top)))].sort((a,b)=>a-b); h=tops.length>3?tops[3]-top-.12*fs:full; };   // the panel ends right before the 4th line starts (paragraph gaps included)
  calc(); for(let i=0;i<60&&h>maxH&&fs>14;i++){ fs-=.5; calc(); }
  inn.style.overflow='hidden'; inn.style.height='100%'; sp('height',h+'px'); note.style.alignItems='stretch';
  const w=rd.cur>=0&&rd.words[rd.cur]; if(w) storyScroll(w.el,true);
}   // a long page text shows 3 lines at a time (slide lessons)
addEventListener('resize',()=>{ clearTimeout(fitSlideNote.t); fitSlideNote.t=setTimeout(()=>$$('.scene.point.slide .note').forEach(fitSlideNote),160); });
;
/* ===== js/wordslots.js ===== */
/* ===== WORD SLOTS: ONE way to show and write a word, in every subject and every place (Marwa 2026-11-04, RULES.md "Word slots") =====
   Every place builds the word with wsFill / wsWord below and only gives the word (data): Words tab (.vword), missing letter "type" / "letter" (.qword),
   word / sentence writing "write", "arrange", vowel, math words, explainer (qxWordEl -> .qxw).
   Look: css/wordslots.css (same white, same size, a thin light-white line only under letters to type, a wrong letter is never written).
   Here: the keyboard language follows the word, the word (and its lines) stays above the phone keyboard,
   and while typing the Help bulb stands right under the word; with little room (phone on its side) the header steps aside. */
const WS_IN=['vin','qin','qxin'];
/* THE word component. wsFill(box,text,o) fills box (any element) with the word, one <span class="lt"> per letter; wsWord(text,o) = a new <b class="ws">.
   o.hide: true (every letter) or [letter numbers] = still to write (see-through, keeps its place);  o.faint: hidden letters show faintly (copy the example);
   o.parts: [part texts] = the letters shown in groups in <span class="wsg" data-p> (syllables / chips; ' ' = a space);  o.ltr: left to right inside any subject.
   States the places switch on a letter: hid (to write) · cur (its turn: brighter line) · peek (Help) · got (written) · bad (wrong: shakes, never written).
   The look is ONLY in css/wordslots.css; a place never styles .lt itself. */
const parts0=o=>!!(o&&o.parts&&o.parts.length);
function wsFill(box,text,o){ o=o||{}; text=String(text==null?'':text); box.classList.add('ws'); box.replaceChildren();
  const ar=/[\u0600-\u06FF]/.test(text); box.classList.toggle('ws-ar',ar); if(o.ltr) box.dir='ltr';
  const gs=glyphs(text); box.style.setProperty('--n',gs.length); let k=0;
  const hid=i=>o.hide===true||(Array.isArray(o.hide)&&o.hide.includes(i));
  /* Arabic in iOS Safari: a word cut into one <span> per letter can come out as loose, unjoined letters. So (1) a word that only has to be SHOWN (no letter to write, no groups) is ONE text node
     in ONE span, and (2) when letters must be separate spans (write / groups / ring) each one carries a zero-width joiner on the sides where it joins its neighbour, so it keeps its joined shape. */
  const flat=parts0(o)?o.parts.flatMap(p=>p===' '?[' ']:glyphs(p)):gs;
  const NOJOIN='ءآأإاةدذرزوؤ', joinsNext=(g,n)=>{ if(!g||!n||g===' '||n===' ') return false; const b=arBase(g); return !!b&&!NOJOIN.includes(b[0])&&!!arBase(n); };
  if(ar&&!parts0(o)&&o.hide!==true&&!(Array.isArray(o.hide)&&o.hide.length)&&!o.letters){ const s=el('span','lt',text); s.dataset.i=0; box.append(s); return box; }
  const lt=g=>{ const i=k++; if(g===' ') return el('span','sp',' '); let t=g; if(ar){ const pv=flat[i-1], nx=flat[i+1]; if(joinsNext(pv,g)) t='\u200d'+t; if(joinsNext(g,nx)) t+='\u200d'; } const s=el('span','lt'+(hid(i)?' hid':'')+(o.faint?' fnt':''),t); s.dataset.i=i; return s; };
  const parts=o.parts&&o.parts.length?o.parts:null;   // the parts are shown as given (Arabic syllables may spell a shadda out)
  if(parts) parts.forEach((p,pi)=>{ if(p===' '){ box.append(lt(' ')); return; } const g=el('span','wsg'); g.dataset.p=pi; glyphs(p).forEach(c=>g.append(lt(c))); box.append(g); });
  else gs.forEach(g=>box.append(lt(g)));
  return box; }
const wsWord=(text,o)=>wsFill(el('b',''),text,o);
// the letter whose turn it is gets the brighter line (the first one still to write)
function wsCur(box){ if(!box) return null; $$('.lt.cur',box).forEach(x=>x.classList.remove('cur')); const n=$('.lt.hid',box); if(n) n.classList.add('cur'); return n; }
// a wrong letter: never written, the place shakes
function wsBad(n){ if(!n) return; n.classList.remove('bad'); void n.offsetWidth; n.classList.add('bad'); clearTimeout(n._wb); n._wb=setTimeout(()=>n.classList.remove('bad'),450); }
// Help: the letter shows see-through for a moment
function wsPeek(L,ms){ L=[].concat(L).filter(Boolean); L.forEach(x=>x.classList.add('peek')); setTimeout(()=>L.forEach(x=>x.classList.remove('peek')),ms||tokMs('--help-letter-ms',1500)); }
const wsLang=t=>/[؀-ۿ]/.test(String(t||''))?'ar':'en';
// the hidden typing box: English word -> English (Latin) keyboard, Arabic word -> Arabic, a number -> number pad
function wsInput(inp,text,lang){ lang=lang||wsLang(text); inp.lang=lang; inp.setAttribute('lang',lang); inp.dir=lang==='ar'?'rtl':'ltr';
  inp.setAttribute('inputmode',/^\d+$/.test(String(text||''))?'numeric':'text');
  ['autocorrect','autocapitalize','autocomplete'].forEach(a=>inp.setAttribute(a,'off')); inp.spellcheck=false; return inp; }
// German letter line while writing (Ahmed 2026-12-10): one small white line «a = ä   o = ö   u = ü   s = ß» (no background) above the word on a German write screen whose word has one of these letters (ä ö ü ß); a tap on a pair types its German letter as if pressed on the keyboard (goes through the input handler: same right/wrong rules). Typing a/o/u/s on the keyboard is accepted too (sameLetter).
function wsUmlaut(inp,host,word){ if(!host||!inp||!(typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.id==='german')||!/[äöüßÄÖÜ]/.test(String(word||''))) return;   // only words that have one of these letters
  const old=host.querySelector(':scope>.wsum'); if(old) old.remove(); if(getComputedStyle(host).position==='static') host.style.position='relative';
  const bar=document.createElement('div'); bar.className='wsum';
  [['a','ä'],['o','ö'],['u','ü'],['s','ß']].forEach(([l,c])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=l+' = '+c; b.setAttribute('aria-label',c);
    b.addEventListener('pointerdown',e=>e.preventDefault()); b.addEventListener('mousedown',e=>e.preventDefault());
    b.addEventListener('click',e=>{ e.stopPropagation(); inp.value+=c; inp.dispatchEvent(new Event('input',{bubbles:true})); inp.focus({preventScroll:true}); });
    bar.append(b); });
  host.append(bar); }
// keyboard keeper (Ahmed 2026-11-20): a phone only opens the keyboard from a tap, and a typing box that is removed closes it. One off-screen box holds the keyboard open
// while a question is replaced (or when the tap that ends a tile/link question is about to be followed by a typing question); the next typing box takes the focus from it.
function kbKeep(){ let k=document.getElementById('kbkeep'); if(!k){ k=document.createElement('input'); k.id='kbkeep'; k.type='text'; k.setAttribute('aria-hidden','true'); k.tabIndex=-1;
    ['autocorrect','autocapitalize','autocomplete'].forEach(a=>k.setAttribute(a,'off')); k.setAttribute('enterkeyhint','done'); k.readOnly=false;
    k.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;margin:0;font-size:16px;pointer-events:none;'; document.body.append(k); }
  try{ k.focus({preventScroll:true}); }catch(e){} return k; }
function kbDrop(){ const k=document.getElementById('kbkeep'); if(k&&document.activeElement===k) k.blur(); }
const kbTyping=()=>{ const a=document.activeElement; return !!(a&&a.tagName==='INPUT'&&a.id&&a.id!=='kbkeep'&&/^(qin|qxin|vin)$/.test(a.id)); };
// the lowest fixed thing above the typing word: the question title, or the progress stars under it (the stars stay visible while typing)
function qTopEl(){ const h=$('.quiz .qhead'), d=$('.quiz .qdots'); return d&&d.offsetHeight&&!document.body.classList.contains('ws-tight')&&h&&d.getBoundingClientRect().bottom>h.getBoundingClientRect().bottom?d:h; }
function wsParts(){ const a=document.activeElement, id=a&&a.id; if(!WS_IN.includes(id)) return null;
  const st=$('#stage'), stTop=st?st.getBoundingClientRect().top:0;
  if(id==='vin'){ const w=$('.vword'); if(!w) return null; const tools=$('.vtools'); return {word:w,movers:[$('.vwrow'),$('.vinfo'),tools].filter(Boolean),bottom:tools||w,top:stTop+6,help:0}; }
  if(id==='qin'){ const qw=$('.qword'); if(!qw) return null; const hd=qTopEl(); const pic=$('.quiz .qplay'); return {word:$('b',qw)||qw,movers:[qw,pic].filter(Boolean),pic,bottom:qw,top:hd?hd.getBoundingClientRect().bottom+4:stTop,help:1,head:$('.quiz .qhead'),say:$('.qsay',qw)}; }
  const bx=a.closest('.qx'), line=a.closest('.qxline'); if(!bx||!line) return null; const hd=qTopEl();
  return {word:$('.qxw',line)||line,movers:[bx],bottom:line,top:hd?hd.getBoundingClientRect().bottom+4:stTop,help:1,head:$('.quiz .qhead'),say:$('.qxsay',bx)}; }
// how much of the screen the phone keyboard leaves: the visible top and bottom (page px). Inside a frame (preview) the phone does not tell the frame, so a touch screen guesses the keyboard.
function framedTouch(){ try{ return window.top!==window&&window.name!=='es-rot'&&matchMedia('(pointer:coarse)').matches; }catch(e){ return matchMedia('(pointer:coarse)').matches; } }
let WS_GUESS=false;   // true while the room is only a guess (framed preview): then the keyboard never reports back, so nothing may react to scroll/resize events (that made the word jump up and down)
function wsRoom(){ WS_GUESS=false; if(typeof kbEditing==='function'&&!kbEditing()) return null; const vv=window.visualViewport, H=document.documentElement.clientHeight||innerHeight; if(!vv) return null;   // the page height without the keyboard (js/core.js kbRoom)
  if(H-vv.height>120) return {top:vv.offsetTop,bottom:vv.offsetTop+vv.height};
  let framed=false; try{ framed=window.top!==window&&window.name!=='es-rot'; }catch(e){ framed=true; }
  if(framed&&matchMedia('(pointer:coarse)').matches){ WS_GUESS=true; return {top:0,bottom:Math.round(H*(innerWidth>H?.42:.55))}; }
  return null; }
function wsKeep(){
  const prev=$$('.ws-mv'); prev.forEach(e=>{ e.style.translate=''; });   // measured from the natural place; the transition is off, so no visible jump while the phone keeps reporting scroll/resize
  const P0=wsParts(), R=P0&&wsRoom(), open=!!R, B=document.body;
  if(open&&!WS_GUESS&&typeof kbPin==='function') kbPin();   // the page never stays slid under the keyboard (js/core.js)
  B.classList.toggle('ws-typing',open);
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
  B.classList.toggle('ws-tight',open&&R.bottom-R.top<rem*(document.activeElement&&document.activeElement.id==='vin'?40:22));   // little room (phone on its side): the title, lesson name and road step aside while typing
  wsHelp(null);
  prev.forEach(e=>e.classList.remove('ws-mv'));
  if(!open) return;
  let lift=wsLift(wsParts()||P0,R);
  if(lift.short&&!B.classList.contains('ws-tight')){ B.classList.add('ws-tight'); lift.undo(); lift=wsLift(wsParts()||P0,R); }   // still not enough room above the keyboard: the header steps aside too
  if(lift.P.help) wsHelp(lift.P,R);
}
// lift the word (and its lines) so all of it, and the Help bulb under it, stand above the keyboard; short = it still does not fit
function wsLift(P,R){
  const w=P.word.getBoundingClientRect(), pad=Math.max(10,w.height*.15);
  const hh=0;   // the Help bulb stands BESIDE the word (opposite the speaker), so it takes no height
  const top=Math.max(P.top,R.top+6);
  const over=Math.max(P.bottom.getBoundingClientRect().bottom,w.bottom+hh)+pad-R.bottom;
  let sh=over>0?Math.min(Math.max(0,w.top-top),over):0;
  if(over<=0&&w.top<top) sh=w.top-top;   // the phone scrolled the page: bring the word back down into sight
  // the picture no longer rises with the word: the lesson page ends above the keyboard (css/wordslots.css), so the picture shrinks in its own room and covers nothing
  if(sh) P.movers.forEach(m=>{ m.style.translate='0 '+(-Math.round(sh))+'px'; m.classList.add('ws-mv'); });
  return {P,short:over-sh>1,undo:()=>P.movers.forEach(m=>{ m.style.translate=''; m.classList.remove('ws-mv'); })};
}
const wsHelpEls=()=>$$('#lmeta .qxhelp, #lmeta .qhelpb, .quiz>.qhelpb').filter(h=>!h.hidden&&getComputedStyle(h).display!=='none');
// while typing, the Help bulb stands right beside the word, on the side away from the Listen speaker (fixed: it never moves the layout)
function wsHelp(P,R){
  $$('.ws-side').forEach(h=>{ h.classList.remove('ws-side'); h.style.left=''; h.style.top=''; });
  if(!P) return;
  const r=P.word.getBoundingClientRect(), bot=R?R.bottom:innerHeight, topL=R?R.top:0, sr=P.say&&P.say.getBoundingClientRect();
  const sayRight=!!(sr&&sr.width&&(sr.left+sr.width/2>r.left+r.width/2));   // speaker right of the word -> bulb on its left, and the other way round
  wsHelpEls().forEach(h=>{ h.classList.add('ws-side'); const s=h.offsetWidth||28, g=Math.max(4,r.height*.08);
    const hasSay=!!(sr&&sr.width); let x, y=(hasSay?sr.top+sr.height/2:r.top+r.height/2)-s/2;   // 2026-11-11 (Ahmed): the bulb stands NEXT TO THE SPEAKER, on the far side of it from the word (all pages, questions too)
    if(hasSay) x=sayRight?sr.right+g:sr.left-s-g; else x=r.left-s-g;
    if(x<4||x+s>innerWidth-4) x=hasSay?(sayRight?sr.left-s-g:sr.right+g):(x<4?r.right+g:r.left-s-g);   // no room on that side: the other side of the speaker
    if(x<4||x+s>innerWidth-4){ x=sayRight?r.left:r.right-s; y=r.top-s-4; }   // the word fills the width: the bulb sits just above its corner, never over a letter
    x=Math.max(4,Math.min(innerWidth-s-4,x)); y=Math.max(topL+2,Math.min(bot-s-6,y));   // never under the keyboard
    h.style.left=Math.round(x)+'px'; h.style.top=Math.round(y)+'px'; });
}
if(window.visualViewport) ['resize','scroll'].forEach(e=>visualViewport.addEventListener(e,()=>{ if(!WS_GUESS) wsKeep(); }));
document.addEventListener('focusin',e=>{ if(e.target&&WS_IN.includes(e.target.id)) (framedTouch()?[60,400]:[50,300,650,1000]).forEach(t=>setTimeout(wsKeep,t)); });
document.addEventListener('focusout',e=>{ if(e.target&&WS_IN.includes(e.target.id)) setTimeout(wsKeep,60); });
addEventListener('resize',()=>{ if(!WS_GUESS) setTimeout(wsKeep,80); }); addEventListener('orientationchange',()=>setTimeout(wsKeep,400));
;
/* ===== js/vocab.js ===== */
/* VOCABULARY tab + the shared celebration. */
/* ---------- Celebration: used for every correct answer (word written, question answered) ---------- */
function fanfare(){ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>{ tone(f,'triangle',.11,.35); tone(f*2,'sine',.04,.3); },i*110)); setTimeout(()=>{ tone(1568,'sine',.05,.5,1.2); tone(2093,'sine',.04,.5); },480); }
function celebrate(target){
  fanfare(); confetti(110);
  if(!anim||!target) return;
  const r=target.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(let i=0;i<10;i++){ const s=el('div','spark',STAR(true)); document.body.append(s);
    const a=Math.PI*2*i/10, d=90+Math.random()*80;
    G.set(s,{left:cx,top:cy,xPercent:-50,yPercent:-50,scale:.2});
    G.to(s,{x:Math.cos(a)*d,y:Math.sin(a)*d,scale:.6+Math.random()*.5,rotation:Math.random()*360,duration:.7,ease:'power2.out'});
    G.to(s,{opacity:0,duration:.35,delay:.55,onComplete:()=>s.remove()}); }
  G.fromTo(target,{scale:1},{scale:1.15,duration:.15,yoyo:true,repeat:1,ease:'power1.out'});
}

/* ---------- Vocabulary: picture + word + meaning (with its own speaker); parts then whole word x3; then the child writes it ---------- */
const vs={i:0, run:0, mode:'learn', src:null, files:{}, pos:0, letters:[]};
let VDONE={}; try{ VDONE=JSON.parse(localStorage.getItem('zoom-vocab')||'{}')||{}; }catch(e){}
const vDone=()=>VDONE[LESSON.id]=VDONE[LESSON.id]||[];
const vSleep=(ms,run)=>new Promise((res,rej)=>setTimeout(()=>run===vs.run?res():rej('stop'),ms));
let lastCancel=0, keepU=[];
function vStop(){ vs.run++; if(typeof wordMotionReset==='function') wordMotionReset(false); try{ if(speechSynthesis.speaking||speechSynthesis.pending){ speechSynthesis.cancel(); lastCancel=Date.now(); } }catch(e){} if(vs.src){ try{vs.src.stop();}catch(e){} vs.src=null; } }
// talking voice of the device (used only where there is no recording yet)
// Arabic is NEVER machine-voiced: only Ahmed's recordings; a missing one stays silent
// voice packs: a paper (exam) ships voice.mp3 + voice.json made with the man's Kokoro voice; English text found there is played from it, the device voice is only the last resort
const VP={packs:[],key:t=>String(t||'').replace(/\s+/g,' ').trim().toLowerCase()};
async function vpLoad(base){
  VP.packs=[]; if(!base) return;
  for(const b of [].concat(base)){   // one folder, or several (a custom test mixes questions of several papers: js/custom-test.js)
    try{ const [idx,ab]=await Promise.all([fetch(b+'voice.json').then(r=>r.json()),fetch(b+'voice.mp3').then(r=>r.arrayBuffer())]); await ensureCtx();
      const buf=await decodeSnd(player.ctx,ab); VP.packs.push({idx,buf}); }catch(e){} }
}
function vpClip(text){ const k=VP.key(text); for(const p of VP.packs){ const c=p.idx[k]; if(c) return [p.buf,c]; } return null; }
/* TEXT -> CLIP index (Ahmed 2026-12-04): a line the app has to say but has no clip of its own (a bond question "3 and what make 7", an ordinal "The cat is the ___ from the top") used to go to the phone's
   woman voice (English) or to silence (Arabic). data/tts-clips.json maps "lang|text" to a clip made in the approved man voice (tools: audio-plan/gen_tts_clips.py); the phone voice is only the last resort. */
const TTSC={m:null,p:null,load(){ if(!TTSC.p) TTSC.p=fetch('data/tts-clips.json').then(r=>r.ok?r.json():{map:{}}).catch(()=>({map:{}})).then(j=>TTSC.m=j.map||{}); return TTSC.p; },
  key:(l,t)=>l+'|'+String(t||'').replace(/\s+/g,' ').trim().toLowerCase()};
function tts(text,lang='en',rate=.8){
  if(lang==='ar'&&text&&!/[\u0600-\u06FF]/.test(text)&&/[A-Za-z]/.test(text)) lang='en';   // English words inside an Arabic subject (math «ten and what make 12») = the English man voice, never the Arabic voice (Ahmed 2026-12-22)
  return TTSC.load().then(m=>{ const f=m[TTSC.key(lang,text)]; if(f) return playFile('data/'+f).catch(()=>ttsRaw(text,lang,rate)); return ttsRaw(text,lang,rate); });
}
function ttsRaw(text,lang='en',rate=.8){
  if(lang!=='ar'){ const c=vpClip(text); if(c) return playBuf(c[0],Math.max(0,c[1][0]-.02),c[1][1]-c[1][0]+.06); }
  return new Promise(res=>{
    if(lang==='ar'||!('speechSynthesis' in window)||!text){ setTimeout(res,350); return; }
    const go=()=>{
      try{ speechSynthesis.resume(); }catch(e){}
      const u=new SpeechSynthesisUtterance(text), vv=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(lang));
      const pick=vv.find(v=>/google|natural|samantha|aria|jenny|salma|shakir|zeina|maged/i.test(v.name))||vv[0]; if(pick) u.voice=pick;
      u.lang=lang==='ar'?'ar-EG':'en-US'; u.rate=rate; u.volume=1;
      keepU.push(u); if(keepU.length>8) keepU.shift();   // Safari drops the end signal of utterances it forgets
      let done=false; const fin=()=>{ if(!done){ done=true; res(); } };
      u.onend=fin; u.onerror=fin; setTimeout(fin,1400+text.length*240/rate); speechSynthesis.speak(u);
    };
    const wait=Math.max(0,150-(Date.now()-lastCancel)); wait?setTimeout(go,wait):go();   // Safari ignores a voice started right after a stop
  });
}
// tapping a word of a sentence on the screen reads THAT word alone (a child learning to read needs to hear which word it is)
const TAPWORD='.xqt,.xtext,.xsec,.qask,.qsen>span:not(.qopts)', TAPSKIP='button,input,textarea,select,a,.xbl,.xo,.xit,.qopts,.xwarn';
function wordAtPoint(x,y){
  let n,o; if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(x,y); if(c){ n=c.offsetNode; o=c.offset; } }
  else if(document.caretRangeFromPoint){ const r=document.caretRangeFromPoint(x,y); if(r){ n=r.startContainer; o=r.startOffset; } }
  if(!n||n.nodeType!==3) return '';
  const re=/[A-Za-z0-9\u0660-\u0669][A-Za-z0-9\u0660-\u0669']*/g; let m;
  while((m=re.exec(n.data))){ if(o>=m[0].length*0+m.index&&o<=m.index+m[0].length){
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[0].length);
    const hit=[...r.getClientRects()].some(b=>x>=b.left-3&&x<=b.right+3&&y>=b.top-3&&y<=b.bottom+3);
    return hit?m[0].replace(/^'+|'+$/g,''):''; } }
  return '';
}
document.addEventListener('click',e=>{
  const t=e.target; if(!t.closest||!t.closest(TAPWORD)||t.closest(TAPSKIP)||isAr()) return;
  const w=wordAtPoint(e.clientX,e.clientY); if(!w) return;
  vStop(); if(typeof stopAll==='function') stopAll(); tts(w.replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660),'en',.75).catch(()=>{});
});
function playBuf(buf,from=0,dur){ return new Promise(res=>{ const s=player.ctx.createBufferSource(); s.buffer=buf; s.connect(player.ctx.destination);
  vs.src=s; s.onended=()=>{ if(vs.src===s) vs.src=null; res(); }; dur!=null?s.start(0,from,dur):s.start(0,from); }); }
async function playFile(url){ const vr0=vs.run; await ensureCtx(); if(vr0!==vs.run) return;   // stopped (left the lesson) while loading: never start after the stop
  let buf=await libBuffer(url,player.ctx).catch(()=>null); if(vr0!==vs.run) return;   // a recording from the audio library wins; else the file in the app
  if(!buf){ const parts=await composeFiles(url).catch(()=>null);   // a sentence with variables: its pieces, one after the other
    if(vr0!==vs.run) return; if(parts){ const run=vr0; for(let k=0;k<parts.length;k++){ if(run!==vs.run) return; await playFile(parts[k]); if(k<parts.length-1&&run===vs.run) await new Promise(r=>setTimeout(r,70)); } return; } }
  if(!buf){
    if(!vs.files[url]) vs.files[url]=fetch(url).then(r=>{ if(!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(b=>decodeSnd(player.ctx,b)).catch(()=>{ delete vs.files[url]; return null; });
    buf=await vs.files[url]; if(vr0!==vs.run) return;
  }
  if(!buf){ if(isAr()){ await nap(350); return; } throw new Error('missing audio'); }   // Arabic: a recording not made yet is silent
  return playBuf(buf); }
// load + decode a sound BEFORE it is needed (the first play of a file waits for the network otherwise: Ahmed 2026-11-09 "the sound lags on the first join")
async function warmFile(url){ try{ if(!url) return; await ensureCtx(); if(await libBuffer(url,player.ctx).catch(()=>null)) return;
  const cp=await composeFiles(url).catch(()=>null); if(cp){ await Promise.all(cp.map(warmFile)); return; }
  if(!vs.files[url]) vs.files[url]=fetch(url).then(r=>{ if(!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(b=>decodeSnd(player.ctx,b)).catch(()=>{ delete vs.files[url]; return null; }); await vs.files[url]; }catch(_){} }
async function playClip([s,e]){ try{ await ensureAudio(); }catch(err){ return; } if(!player.bufs.n) return; return playBuf(player.bufs.n,Math.max(0,s-.03),e-s+.08); }   // single words: normal speed
const sayWord=v=>v.audio&&v.audio.word?playFile(v.audio.word):v.clip?playClip(v.clip):tts(v.word,isAr()?'ar':'en',.75);
// LETTER-WORDS component (letter lessons): each word has v.har (fatha|damma|kasra|sukoon). Beside the word sits the haraka boy (library ar-boy-<har>);
// saying the word first says the letter's name and the haraka's name ("ألف، فتحة"), then the word. Recordings: letter.nameAudio + data/arabic/shared/h-<har>.mp3.
const letterWords=()=>LESSON.type==='letter'&&LESSON.vocab.some(v=>v.har);
const sayHead=async v=>{ if(letterWords()&&v.har){ const vr=vs.run; if(LESSON.letter&&LESSON.letter.nameAudio) await playFile(/^(data\/|https?:|\/)/.test(LESSON.letter.nameAudio)?LESSON.letter.nameAudio:LESSON.base+LESSON.letter.nameAudio);   /* Easy Study resolves nameAudio already (letter.js): never add the lesson folder twice, that made the letter name silent (Ahmed 2026-12-04) */ if(vr!==vs.run) return; await playFile(LESSON.base+'../shared/k-h-'+v.har+'.mp3'); if(vr!==vs.run) return; await nap(250); if(vr!==vs.run) return; } return sayWord(v); };
// the whole word said after its parts (her second take sounds natural there); falls back to the first take
const sayWordAgain=v=>v.audio&&v.audio.again?playFile(v.audio.again):sayWord(v);
const sayAr=v=>v.audio&&v.audio.ar?playFile(v.audio.ar):tts(v.ar,'ar',.85);
const sayPart=p=>p.silent?new Promise(r=>setTimeout(r,350)):p.audio?playFile(p.audio):p.say?tts(p.say,isAr()?'ar':'en',.7):new Promise(r=>setTimeout(r,300));

// the small speaker next to a text: just a blue line drawing, not a round button
const SAY_LN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const VHAR={fatha:'\u0640\u064E',damma:'\u0640\u064F',kasra:'\u0640\u0650',sukoon:'\u0640\u0652'};
function showWords(){
  vs.seen=new Set();   // the words taught in THIS visit: the stars screen comes only when the child has been through the WHOLE tab (earlier visits never make the first word the last)
  stage.innerHTML='';
  vs.i=Math.min(vs.i,LESSON.vocab.length-1);
  $('#lesson').classList.add('vtab'); $('#lesson').classList.toggle('vmode',vMode()); setRail([]); vLayout();
  const wrap=el('div','vocab'), pick=el('div','vpick');
  LESSON.vocab.forEach((v,i)=>{ const b=el('button','vthumb'+(i===vs.i?' on':''),`${vMode()?`<span class="vtw">${v.word}</span>`:`<img src="${v.img}" alt=""${/\.png$/i.test(v.img)?' class="cut"':''}>`}<b>${i+1}</b>${vDone().includes(v.word)?`<span class="vst">${STAR(true)}</span>`:''}`);
    if(v.har&&i&&LESSON.vocab[i-1].har!==v.har) b.classList.add('vgrp');   // letter lessons: words grouped by haraka (fatha, damma, kasra, sukoon)
    b.setAttribute('aria-label',`Word ${i+1}: ${v.word}`); b.addEventListener('click',()=>{ vs.i=i; vTeach(); }); pick.append(b); });
  wrap.innerHTML=`<div class="vwrow">${letterWords()?'<img class="vboy" alt="">':''}<div class="vword"></div><button class="vsay" aria-label="${isAr()?'اسمع الكلمة':tr('Listen')}">${SAY_LN}</button></div>
    <div class="vinfo"><div class="vstatus"></div><div class="vmeaning" dir="rtl"><span class="vm-t"></span><button class="vm-say" aria-label="Arabic meaning">${SAY_LN}</button></div></div>
    <div class="vtools"></div><div class="vimgwrap"><img class="vimg" alt=""></div>`;
  wrap.append(pick); stage.append(wrap); vPickFit();
  $('.vm-say').addEventListener('click',e=>{ e.stopPropagation(); const v=LESSON.vocab[vs.i]; $('.vmeaning').classList.add('lit'); sayAr(v).then(()=>$('.vmeaning')&&$('.vmeaning').classList.remove('lit')); });
  $('.vsay').addEventListener('click',e=>{ e.stopPropagation(); if(vMode()) return vMeanSay('all'); vStop(); if(vs.mode==='learn'){ vs.mode='idle'; vRail(); } sayHead(LESSON.vocab[vs.i]); });   // the small speaker beside the word (replaces the Listen / Stop buttons)
  vTools(); vRender(true); vRail(); vCar(false);
  if(vMode()){ $('.vword').addEventListener('click',()=>vMeanSay('word')); $('.vmeaning').addEventListener('click',()=>vMeanSay('rel')); }
  showHint(pick,LESSON.hints&&LESSON.hints.vocabPick,900,'vocabPick');
  setTimeout(()=>{ if(tab==='words') vTeach(); },350);
  setTimeout(()=>{ if(typeof wordMotionWarm==='function') wordMotionWarm(LESSON.vocab); },1500);   // lazy: the catalog and this lesson's motion sounds load a moment after the tab is up
}
function vRender(fill){
  const v=LESSON.vocab[vs.i], img=$('.vimg');
  if(typeof wordMotionReset==='function') wordMotionReset(false);
  if(!img._fit){ img._fit=1; img.addEventListener('load',vFitImg); }
  { const wr=img.parentElement; if(wr&&!wr._ro&&window.ResizeObserver){ wr._ro=1; let f=0; new ResizeObserver(()=>{ cancelAnimationFrame(f); f=requestAnimationFrame(vFitImg); }).observe(wr); } }   // the picture's room changes (keyboard layout): refit its frame
  if(v.img&&img.getAttribute('src')!==v.img){ img.src=v.img; if(anim){ G.set(img,{opacity:0}); const go=()=>G.to(img,{opacity:1,duration:.3}); img.decode?img.decode().then(go,go):go(); } }
  const boy=$('.vboy'); if(boy){ boy.hidden=!v.har; if(v.har) boy.src=LESSON.base+'../../pics/boy-'+v.har+'.png'; }
  img.alt=v.word; img.classList.toggle('cut',/\.png$/i.test(v.img||'')); if(vMode()&&v.rel) $('.vm-t').innerHTML=`<small>${v.rel.label}</small><span>${v.rel.text}</span>`; else $('.vm-t').textContent=v.ar||''; $('.vmeaning').hidden=!(v.ar||v.rel);   // library cut-outs are png
  $$('.vthumb').forEach((b,i)=>b.classList.toggle('on',i===vs.i));
  const pk=$('.vpick'), on=$('.vthumb.on'); if(pk&&on&&pk.scrollWidth>pk.clientWidth) pk.scrollTo({left:on.offsetLeft-pk.clientWidth/2+on.offsetWidth/2,behavior:'smooth'});   // keep the current word in view in the strip
  const w=$('.vword'); w.innerHTML=''; w.classList.remove('lit','writing','focus');
  w.style.fontSize='';
  wsFill(w,v.word,{hide:!fill,parts:v.parts.map(p=>p.t)});   // THE word component (js/wordslots.js): hidden letters keep their place
  fitWord();
}
const vStatus=t=>{ const s=$('.vstatus'); if(s){ s.textContent=t; if(anim) G.fromTo(s,{opacity:0},{opacity:1,duration:.3}); } };
// "meaning" lessons (nasheed): no spelling or writing; hear the word, then its meaning or plural (rel = {label,labelAudio,text,audio})
const vMode=()=>LESSON.vocabMode==='meaning';
const sayRel=v=>v.rel.labelAudio?playFile(v.rel.labelAudio).then(()=>v.rel.audio?playFile(v.rel.audio):0):tts(v.ar,'ar',.85);
async function vMeanSay(what){
  vStop(); const run=++vs.run, v=LESSON.vocab[vs.i]; vs.mode='idle'; vRail();
  try{
    if(what!=='rel'){ $('.vword').classList.add('lit'); await sayWord(v); if(run!==vs.run) return; $('.vword').classList.remove('lit'); await vSleep(500,run); }
    if(what!=='word'||vs.mode==='idle'){ $('.vmeaning').hidden=false; $('.vmeaning').classList.remove('hid'); $('.vmeaning').classList.add('lit'); await sayRel(v); if(run===vs.run) $('.vmeaning').classList.remove('lit'); }
  }catch(e){}
}
async function vMean(){
  vStop(); hideHint(); const run=++vs.run; vs.mode='learn'; vRail();
  const v=LESSON.vocab[vs.i]; vRender(true); vStatus(tr('Listen!'));   // the plural / meaning / opposite word stays WRITTEN under the word the whole time (Marwa 2026-11-06); it lights up while it is spoken
  try{
    await vSleep(500,run);
    for(let rep=0;rep<2;rep++){
      $('.vword').classList.add('lit'); await sayWord(v); if(run!==vs.run) return; $('.vword').classList.remove('lit'); await vSleep(700,run);
      const m=$('.vmeaning'); m.classList.remove('hid'); m.classList.add('lit');
      await sayRel(v); if(run!==vs.run) return; m.classList.remove('lit'); await vSleep(900,run);
    }
    vStatus(''); vs.mode='done'; vRail(); celebrate($('.vword'));
    if(vs.popup){ await vSleep(1200,run); if(tab!=='words') return; vs.mode='idle'; vRail(); const x=$('.wpclose'); if(x) x.click(); return; }   // the pen popup (one word seen from the lesson page): NO star, NO progress, NO stars screen - back to the lesson (Marwa 2026-11-06)
    const d=vDone(); if(!d.includes(v.word)){ d.push(v.word); try{ localStorage.setItem('zoom-vocab',JSON.stringify(VDONE)); }catch(e){} } (vs.seen||(vs.seen=new Set())).add(v.word);
    vCar(true); const th=$$('.vthumb')[vs.i]; if(th&&!$('.vst',th)) th.append(el('span','vst',STAR(true)));
    await vSleep(1200,run); if(tab!=='words') return;
    const left=LESSON.vocab.map((x,i)=>i).filter(i=>!vs.seen.has(LESSON.vocab[i].word));
    if(!left.length){ vs.mode='idle'; vRail(); award(LESSON.id,'words'); return; }
    vs.i=left.find(i=>i>vs.i) ?? left[0]; vMean();
  }catch(e){}
}
/* Arabic letters are separate inline spans; iOS Safari stops joining them when a span is animated (opacity/transform), so Arabic letters are never animated by GSAP (the colour states still change). */
const ltAnim=()=>anim&&!$('.vword')?.classList.contains('ws-ar');
async function vTeach(){
  if(vMode()) return vMean();
  vStop(); hideHint(); const ip=$('#vin'); if(ip) ip.blur();
  const run=++vs.run; vs.mode='learn'; vRail();
  const v=LESSON.vocab[vs.i];
  vRender(true); vStatus(tr('Listen!'));
  if(ltAnim()) G.from('.vword .lt',{opacity:0,stagger:.04,duration:.3});
  try{
    await vSleep(500,run);
    $('.vword').classList.add('lit'); await sayHead(v); if(run!==vs.run) return; $('.vword').classList.remove('lit'); await vSleep(800,run);
    const reps=2;   // fixed order: word once, then (parts -> whole word) x2 (Marwa 2026-11-27; both apps, every lesson - the data's vocabRepeats is not read)
    for(let rep=1;rep<=reps;rep++){
      vStatus(isAr()?`${tr('Read with me!')} ${num(rep)}/${num(reps)}`:`Read with me! ${rep}/${reps}`);
      if(ltAnim()) await new Promise(r=>G.to('.vword .lt',{opacity:0,duration:.2,onComplete:r}));
      if(run!==vs.run) return;
      vRender(false); await vSleep(350,run);
      for(let pi=0;pi<v.parts.length;pi++){
        const p=v.parts[pi]; if(p.t===' '){ await vSleep(350,run); continue; }
        const seg=$(`.vword .wsg[data-p="${pi}"]`), lts=$$('.lt',seg); seg.classList.add('on');
        const snd=sayPart(p);
        for(let k=0;k<lts.length;k++){ lts[k].classList.remove('hid'); if(ltAnim()) G.fromTo(lts[k],{scale:1.4},{scale:1,duration:.3,ease:'back.out(3)'}); await vSleep(260,run); }
        await snd; if(run!==vs.run) return;
        seg.classList.remove('on'); await vSleep(750,run);   // longer pause between parts than between letters
        if(p.blend){   // the sounds so far, joined: sh-a-k-e -> "shake"
          let k=pi; const grp=[]; while(k>=0 && v.parts[k].t!==' '){ const g=$(`.vword .wsg[data-p="${k}"]`); if(g) grp.push(g); k--; }
          grp.forEach(g=>g.classList.add('on')); await playFile(p.blend); if(run!==vs.run) return; grp.forEach(g=>g.classList.remove('on')); await vSleep(650,run);
        }
      }
      $('.vword').classList.add('lit'); await sayWordAgain(v); if(run!==vs.run) return; await vSleep(700,run); $('.vword').classList.remove('lit'); await vSleep(500,run);
    }
    if(run===vs.run) vWrite();
  }catch(e){}
}
function vWrite(){
  vStop(); const run=vs.run; vs.mode='write'; vRail();
  const v=LESSON.vocab[vs.i]; vRender(false); $('.vword').classList.add('writing'); vStatus(tr(TOUCH()?'Tap and write!':'Your turn! Write it.'));
  const boxes=$$('.vword .lt'); vs.letters=glyphs(v.word).filter(c=>c!==' '); vs.pos=0; let typed='';
  const inp=el('input','vin'); Object.assign(inp,{type:'text',autocomplete:'off',spellcheck:false,id:'vin'});
  wsInput(inp,v.word,isAr()?'ar':'en'); inp.setAttribute('enterkeyhint','done'); inp.setAttribute('aria-label','Type the word');
  $('.vword').append(inp); $('.vword').addEventListener('click',()=>inp.focus({preventScroll:true}));
  inp.addEventListener('focus',()=>{ $('.vword').classList.add('focus'); if(vs.mode==='write') $('.vstatus').textContent=tr('Your turn! Write it.'); });
  inp.addEventListener('blur',()=>{ const w=$('.vword'); if(w) w.classList.remove('focus'); });
  const cur=()=>boxes.forEach((b,i)=>b.classList.toggle('cur',i===vs.pos));
  cur(); fitWord(); inp.focus({preventScroll:true});   // open the keyboard straight away (an iPhone/iPad only allows it right after a tap, e.g. on Write)
  setTimeout(()=>{ if(vs.mode==='write'&&run===vs.run) wsUmlaut(inp,$('.vword'),v.word); },0);   // after fitWord, so the line never counts in the word's width
  showHint($('.vword .lt.hid.cur')||$('.vword .lt.hid')||$('.vword'),LESSON.hints&&LESSON.hints.vocabWrite,600,'vocabWrite');
  inp.addEventListener('input',()=>{
    hideHint(); const val=inp.value.replace(/\s/g,'');
    if(val.startsWith(typed)){
      for(const ch of val.slice(typed.length)){
        if(vs.pos>=vs.letters.length) break;
        const want=vs.letters[vs.pos];
        if(isAr()&&new RegExp('['+AR_MARKS+']').test(ch)){ typed+=ch; continue; }   // a vowel mark typed on its own is ignored
        if(sameLetter(ch,want)){ const b=boxes[vs.pos]; b.classList.remove('hid','peek'); b.classList.add('got'); typed+=ch; blip(560+vs.pos*40,.05);
          if(ltAnim()) G.fromTo(b,{scale:1.3},{scale:1,duration:.35,ease:'back.out(3)'}); vs.pos++; }
        else { tone(170,'square',.06,.18); wsBad(boxes[vs.pos]); break; }   // never written, the place shakes
      }
    }
    inp.value=typed; cur();
    if(vs.pos>=vs.letters.length && run===vs.run) vWin(v);
  });
}
// Help: show the letter the child is on (faintly) and say the sound of its part
function vHelp(){
  if(vs.mode!=='write') return; const v=LESSON.vocab[vs.i], boxes=$$('.vword .lt'), i=vs.pos; if(i>=boxes.length) return;
  const b=boxes[i]; b.classList.remove('hid'); b.classList.add('peek'); if(ltAnim()) G.fromTo(b,{scale:1.3},{scale:1,duration:.4,ease:'back.out(3)'});
  const seg=b.closest('.wsg'); const p=v.parts[+seg.dataset.p]; seg.classList.add('on'); sayPart(p).then(()=>seg.classList.remove('on'));
  setTimeout(()=>{ if(b.classList.contains('peek')){ b.classList.add('hid'); b.classList.remove('peek'); } },tokMs('--help-letter-ms',1500));
  const inp=$('#vin'); if(inp) inp.focus({preventScroll:true});
}
// word written right: celebrate, say the word, then go straight on to the next word (no "Next" button)
async function vWin(v){
  vs.mode='done'; vRail(); const run=vs.run;
  vStatus(''); celebrate($('.vword'));   // the celebration is the praise: no "Good job" said or written
  // the picture acts out the word (js/wordmotion.js, sound with each movement): starts after the fanfare so two sounds never overlap
  if(!vMode()&&typeof wordMotion==='function'){ await new Promise(r=>setTimeout(r,650)); if(run!==vs.run) return; await wordMotion(v,$('.vimg')).catch(()=>0); if(run!==vs.run) return; }
  if(vs.popup){ await sayWord(v); await new Promise(r=>setTimeout(r,700)); if(typeof wordMotionReset==='function') wordMotionReset(true); if(run!==vs.run||tab!=='words') return; vs.mode='idle'; vRail(); const x=$('.wpclose'); if(x) x.click(); return; }   // the pen popup: no star / progress, only the word, then back to the lesson
  const d=vDone(); if(!d.includes(v.word)){ d.push(v.word); try{ localStorage.setItem('zoom-vocab',JSON.stringify(VDONE)); }catch(e){} } (vs.seen||(vs.seen=new Set())).add(v.word);
  vCar(true);
  const th=$$('.vthumb')[vs.i]; if(th&&!$('.vst',th)) th.append(el('span','vst',STAR(true)));
  await new Promise(r=>setTimeout(r,500)); if(run!==vs.run) return;
  await sayWord(v); await new Promise(r=>setTimeout(r,700)); if(typeof wordMotionReset==='function') wordMotionReset(true); if(run!==vs.run||tab!=='words') return;
  if(vs.popup){ vs.mode='idle'; vRail(); const x=$('.wpclose'); if(x) x.click(); return; }   // popup: one word only, then back to the words page
  const left=LESSON.vocab.map((x,i)=>i).filter(i=>!vs.seen.has(LESSON.vocab[i].word));
  if(!left.length){ const ip=$('#vin'); if(ip) ip.blur(); vs.mode='idle'; vRail(); award(LESSON.id,'words'); return; }
  vs.i=left.find(i=>i>vs.i) ?? left[0]; vTeach();
}
// the 5 buttons are made once and never move; vRail only fades the ones that can't be used now
function vTools(){
  const tools=$('.vtools'); tools.innerHTML='';
  const items=[
    {k:'help',kind:'help',icon:'hint',label:isAr()?'ساعدني':tr('Help'),click:vHelp},
    {k:'teach',kind:'go',icon:'restart',label:isAr()?'علّمني':tr('Teach'),click:vTeach},
    {k:'write',kind:'speed',icon:'pencil',label:isAr()?'اكتب':tr('Write'),click:()=>{ if(vs.mode!=='write') vWrite(); else { const i=$('#vin'); i&&i.focus({preventScroll:true}); } }}
  ];
  (vMode()?items.filter(it=>!['help','write'].includes(it.k)):items).forEach(it=>{ const b=el('button','dash '+it.kind+(it.icon==='restart'?' ln':''),`<span class="rb">${ICON[it.icon]}</span><span>${it.label}</span>`); b.dataset.k=it.k;
    b.addEventListener('pointerdown',e=>{ if($('#vin')&&$('#vin')===document.activeElement) e.preventDefault(); });   // keep the keyboard open
    b.addEventListener('click',it.click); tools.append(b); });
}
function vRail(){
  if(tab!=='words') return; const m=vs.mode, B=k=>$(`.vtools .dash[data-k="${k}"]`)||document.createElement('i'); if(!$('.vtools .dash')) return;
  B('help').classList.toggle('off',m!=='write');
  B('teach').classList.toggle('on',m==='learn');
  B('write').classList.toggle('on',m==='write');
  B('stop').classList.toggle('off',m!=='learn');
  ['listen','teach','write'].forEach(k=>B(k).classList.toggle('off',m==='done'));
}
// make the word fit on one line in its place
function fitWord(){
  const w=$('.vword'); if(!w) return; w.style.fontSize='';
  let fs=parseFloat(getComputedStyle(w).fontSize);
  for(let k=0;k<30 && w.scrollWidth>w.clientWidth+1 && fs>18;k++){ fs-=3; w.style.fontSize=fs+'px'; }
}
const TOUCH=()=>matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0 && !matchMedia('(pointer:fine)').matches;
/* Portrait or landscape, and the sizes, come from the screen size WITHOUT the keyboard:
   the keyboard makes the visible part short, but the page must not change when it opens. */
const vScr={w:innerWidth,h:innerHeight};
function vLayout(){
  const L=$('#lesson'); if(!L) return;
  const typing=document.activeElement&&document.activeElement.id==='vin';
  if(innerWidth!==vScr.w || innerHeight>vScr.h || !typing){ vScr.w=innerWidth; vScr.h=innerHeight; }   // only turning the device (or no keyboard) changes it
  const {w,h}=vScr, land=w>h*1.1, c=(a,x,b)=>Math.round(Math.max(a,Math.min(b,x)));
  L.classList.toggle('v-land',land); L.classList.toggle('v-port',!land); L.classList.toggle('v-short',h<500);
  if(!typing){ const st=$('#stage'); if(st&&st.clientHeight>0) vScr.sh=st.clientHeight; }
  const sh=vScr.sh||h*.62, n=(LESSON&&LESSON.vocab||[]).length||1;
  L.style.setProperty('--wfs',c(34,land?Math.min(w*.07,h*.13):Math.min(w*.13,h*.08),96)+'px');
  L.style.setProperty('--wbtn',c(38,land?Math.min(h*.08,w*.042):Math.min(w*.11,h*.06),60)+'px');
  L.style.setProperty('--pich',c(70,land?Math.min(sh*.78,w*.3):Math.min(w*.45,h*.2),520)+'px');
  if(vs.popup){ L.style.setProperty('--pich',c(90,Math.min(h*.3,w*.55),260)+'px'); L.style.setProperty('--wfs',c(40,Math.min(w*.12,h*.1),84)+'px'); }   // word popup: one compact card (picture and word sized to the card, not to the page)
  L.style.setProperty('--vgap',c(6,h*.014,16)+'px');
  if(land){   // the word pictures: as many columns as give the biggest pictures, filling the right-hand column
    const pw=w*.26, pad=30, gap=c(5,sh*.02,12); let best=[0,1];
    for(let cols=1;cols<=(n>18?6:3);cols++){   /* 26+ words (the alphabet): up to 6 columns so every picture fits the column, never cut (2026-12-10) */ const rows=Math.ceil(n/cols), cw=(pw-(cols-1)*gap)/cols, chh=(sh-pad-(rows-1)*gap)/rows, s=Math.min(cw,chh*4/3); if(s>best[0]) best=[s,cols]; }
    L.style.setProperty('--pw',Math.round(pw)+'px'); L.style.setProperty('--pcols',best[1]); L.style.setProperty('--pgap',gap+'px');
    L.style.setProperty('--thumb',c(n>18?22:40,best[0],140)+'px');
  } else { L.style.setProperty('--thumb',c(48,Math.min(w*.14,h*.07),90)+'px'); }
}
// the picture's white frame hugs the picture (no empty strips): the box is cut to the picture's own proportions, as big as the room allows
function vFitImg(){ const im=$('.vimg'), wrap=im&&im.parentElement; if(!im||!im.naturalWidth||!wrap||!wrap.clientWidth) return;
  const b=parseFloat(getComputedStyle(im).borderTopWidth)||0, pich=parseFloat($('#lesson').style.getPropertyValue('--pich'))||140, ar=im.naturalWidth/im.naturalHeight;
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16, bw=wrap.clientWidth-.75*rem-2*b, bh=wrap.clientHeight-.625*rem-2*b;   /* same margins as the css max-width/max-height, so the box never gets clamped away from the picture's shape */ let h=document.body.classList.contains('kb-open')?bh:Math.min(pich-2*b,bh), w=h*ar;   // keyboard open: the picture takes ALL the room it has (Ahmed 2026-12-08)
   if(w>bw){ w=bw; h=w/ar; }   // w x h = the PICTURE; the frame border is added round it
  im.style.maxWidth='none'; im.style.maxHeight='none'; im.style.width=Math.max(20,w)+2*b+'px'; im.style.height=Math.max(20,h)+2*b+'px'; }   // inline size = the picture's own shape; css max-* must never clamp one side (it left white strips)
// word buttons without pictures (vmode) in the landscape column: as many columns as it takes so every word shows whole (never cut at the bottom)
function vPickFit(){ const pk=$('.vpick'); if(!pk) return; pk.style.gridTemplateColumns=''; if(!$('#lesson').classList.contains('vmode')||!$('#lesson').classList.contains('v-land')) return;
  for(let c=2;c<=4&&pk.scrollHeight>pk.clientHeight+1;c++) pk.style.gridTemplateColumns=`repeat(${c},auto)`; }
if(window.visualViewport) visualViewport.addEventListener('resize',()=>{ if(tab==='words'&&$('.vword')) setTimeout(()=>{ fitWord(); vFitImg(); },120); });   // keyboard opens/closes: the layout changes (css/vocab.css, picture left), so refit the word and the picture
addEventListener('resize',()=>{ if(tab==='words'){ vLayout(); fitWord(); vPickFit(); setTimeout(vFitImg,60); } });
// iPhone may slide the page under the keyboard: js/core.js (kbSync / kbPin) slides it back, for every screen

// the car in the header moves one step for every word learned
function vCar(drive){ const n=LESSON.vocab.length||1; if(drive){ carDrive(true); setTimeout(()=>carDrive(false),900); } carFrac(vDone().length/n); }

/* ---------- Pen on lesson words: a word that is also in this lesson's Words tab gets a small pen; it opens that ONE word in the usual
   learn-then-write page as a popup over the page the child is on, and closing it puts him back exactly there ---------- */
const WP={saved:null};
function wpClose(){
  const s=WP.saved; if(!s) return; WP.saved=null; (WP.back||[]).forEach(n=>n.remove()); WP.back=null; vStop(); vs.popup=0; vs.mode='idle';
  s.L.vocab=s.vocab; vs.i=s.i; tab=s.tab; const L=$('#lesson'); L.className=s.cls;
  stage.innerHTML=''; s.stage.forEach(n=>stage.append(n)); rail.innerHTML=''; s.rail.forEach(n=>rail.append(n)); trackCar.style.transform=s.car;
}
function wpOpen(v){
  if(WP.saved) return;
  const L=$('#lesson'); stopAll(); vStop(); hideHint();
  WP.saved={L:LESSON,vocab:LESSON.vocab,i:vs.i,tab,cls:L.className,stage:[...stage.childNodes],rail:[...rail.childNodes],car:trackCar.style.transform};
  // the page the child is on stays visible (still copy) under a dim; the word page is the popup card on top
  const back=stage.cloneNode(false); back.classList.add('wpback'); back.setAttribute('inert',''); back.setAttribute('aria-hidden','true'); WP.saved.stage.forEach(n=>back.append(n.cloneNode(true)));
  const dim=el('div','wpdim'); stage.after(back,dim); WP.back=[back,dim]; dim.addEventListener('click',wpClose);
  LESSON.vocab=[v]; vs.i=0; vs.popup=1; tab='words'; L.classList.add('wpop');
  showWords();
  const x=el('button','rb popx wpclose',ICON.close); x.setAttribute('aria-label','Close'); stage.append(x); x.addEventListener('click',wpClose);
}
const wpKey=t=>String(t||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^a-z'\u0621-\u064A]/g,'');
let penAdded=0;
function penify(){
  penAdded=0;
  if(!LESSON||!LESSON.vocab||!LESSON.vocab.length||tab==='words'||WP.saved) return;
  // one word -> its vocab entry; a phrase ("shake hands", "alarm clock") -> its words in order (the pen goes on its LAST word)
  const by={}, multi=[]; LESSON.vocab.forEach(v=>{ const ws=String(v.word).trim().split(/\s+/).map(wpKey).filter(Boolean); if(!ws.length) return;
    if(ws.length>1) multi.push({ws,v}); else { by[ws[0]]=v; if(/^\u0627\u0644/.test(ws[0])) by[ws[0].slice(2)]=by[ws[0].slice(2)]||v; } });
  const txt=sp=>sp.firstChild&&sp.firstChild.nodeType===3?sp.firstChild.data:sp.textContent;
  const find=k=>by[k]||(/^\u0627\u0644/.test(k)&&by[k.slice(2)])||null;   // Arabic: "\u0627\u0644\u0652\u0623\u064E\u0631\u0652\u0646\u064E\u0628\u064F" in a text is the vocab word "\u0623\u064E\u0631\u0652\u0646\u064E\u0628" (harakat already ignored)
  const pen=(sp,v)=>{ sp._pen=1; const b=el('span','wpn',ICON.pencil); b.setAttribute('role','button'); b.setAttribute('aria-label','Learn the word '+v.word);
    b.addEventListener('click',e=>{ e.stopPropagation(); e.preventDefault(); wpOpen(v); }); sp.classList.add('haspen'); sp.append(b); penAdded++; };
  const all=$$('#stage .w, #stage .alw').filter(sp=>!sp.closest('.wpback'));
  all.forEach((sp,i)=>{
    if(sp._pen!==undefined||sp.classList.contains('alans')) return; const k=wpKey(txt(sp));
    for(const m of multi){ const n=m.ws.length; if(i+1<n||m.ws[n-1]!==k) continue;   // this span ends the phrase: the n-1 spans before it (same line) must be its first words
      const prev=all.slice(i-n+1,i); if(prev.every((p,j)=>p.parentElement===sp.parentElement&&wpKey(txt(p))===m.ws[j])) return pen(sp,m.v); }
    const v=find(k); sp._pen=v?1:0; if(v) pen(sp,v);
  });
  if(penAdded&&typeof qFitAsk1==='function'&&$('.quiz')) qFitAsk1();   // pens are added after the question line was fitted: fit again so the last word + its pen never poke out of the box (2026-12-10)
}
{ let pt=0; new MutationObserver(()=>{ clearTimeout(pt); pt=setTimeout(penify,60); }).observe(stage,{childList:true,subtree:true}); }
;
/* ===== js/wordmotion.js ===== */
/* WORD MOTION — the reward when a child WRITES a vocabulary word right (Easy Study words tab + Easy Words; ONE file shared by both apps, built in by both build scripts).
   The word's picture moves according to its meaning (kangaroo hops out, carrot is eaten, hand fingers flutter...) with a sound effect fired at the exact moment of each movement.
   ONE source: data/motion/catalog.json = LIBRARY PICTURE id -> motion type (so every word that shows that picture, in any subject or app, moves the same); data/motion/types.json documents the sound of
   each type; sounds data/motion/sfx/*.mp3 are generated by code (no licence); recipe + prototype: /mnt/project-files/motion-proto (tools/build_catalog.py, tools/gen_sfx.py).
   Rules: only transforms / opacity / mask on the ONE picture (never a CSS filter or shadow on a repeated element: iPad); sounds only as the reward after a correct write (autoplay rule);
   catalog + sounds are loaded lazily the first time the words tab opens (wordMotionWarm), never at startup. */
const WM={cat:null,p:null,buf:{},busy:null,el:null,ov:null};
const wmId=src=>{ let i=String(src||'').split('/').pop().replace(/\.(png|jpe?g|webp)(#\w+)?$/i,'').replace(/\.png#\w+$/i,''); return i.replace(/^al-u\d+l\d+-w-/,'').replace(/-u\d+l\d+$/,'').replace(/\.svg$/,''); };
const wmLoad=()=>WM.p||(WM.p=Promise.all([fetch('data/motion/catalog.json').then(r=>r.ok?r.json():{pics:{}}).catch(()=>({pics:{}})),fetch('data/pics/animated/index.json').then(r=>r.ok?r.json():{items:{}}).catch(()=>({items:{}}))]).then(([j,a])=>{ WM.cat=j.pics||{}; WM.anim=a.items||{}; return WM.cat; }));
// ANIMATED PICTURES section (data/pics/animated/index.json, Ahmed 2026-12-09): only approved drawing+motion+sound items. A vocab word points at one by `anim:<id>` or by sharing its `pic`; the item wins over the legacy catalog. Resolves {t: motion type, id: art id, sfx: extra sounds}
function wmResolve(v){ const A=WM.anim||{}; let k=v&&v.anim; if(!k||!A[k]){ k=Object.keys(A).find(x=>A[x].pic&&A[x].pic===wmId(v.img)); } const it=k&&A[k]; if(it&&it.approved) return {item:it,t:it.motion,id:it.art||it.pic||wmId(v.img),sfx:it.sfx||[]}; const id=wmId(v.img); return {t:(WM.cat||{})[id],id,sfx:[]}; }
const WM_SFX={hopOut:['boing'],hopInPlace:['ribbit'],bounce:['thud'],eaten:['crunch'],drink:['gulp'],swim:['bubble'],flyAway:['flap'],launch:['vroom'],driveOut:['vroom'],walkOut:['step'],ring:['ring'],play:['chime'],wave:['flutter'],happy:['boing','chime'],shine:['chime'],grow:['sprout'],swing:['click'],shiver:['bubble'],rise:['whoosh'],fall:['whoosh'],wiggle:['squeak'],fingers:['flutter'],tada:['chime'],floatPop:['pop'],crawl:['tiptap'],biteApple:['crunchapple'],biteApricot:['chomp'],flex:['flex'],flex2:['flex'],bowShot:['click','draw','twang','whoosh'],byeBye:['laugh','flutter'],reachArms:['coo','boing'],rubBack:['rub'],bagBook:['zip','whoosh','pop'],bagFill:['plop','thud'],packOpen:['zip','de-cloth','pop'],carDrive:['de-car-start','de-car-horn','de-car-swoosh'],ballBounce:['de-ballbounce'],chocoEat:['de-crinkle','de-snap','chomp'],dogBark:['de-bark'],doorOpen:['de-door-open','de-door-close'],bushRustle:['de-rustle'],quarkStir:['de-stir','pop'],rainbowDraw:['de-sparkle','chime','de-glitter','pop'],saladChop:['de-chop','pop','plop'],foldShirt:['de-cloth','pop'],skateRoll:['de-skate','pop','whoosh'],waterDrink:['gulp','chime'],zooPlay:['de-trumpet','de-squeak2','de-roar'],biteJag:['crunchapple','chomp'],handWave:['flutter','boing','whoosh'],ichTap:['pop'],duPoint:['pop','boing'],greetMorning:['whoosh','de-crow'],greetDay:['de-chirp'],greetEvening:['de-waves'],greetNight:['de-lullaby'],cloudPuff:['pop','chime'],numBurst:['chime','boing'],jelly:['plop','chime'],xyloPlay:['chime'],rockBoat:['de-waves','whoosh'],iceLick:['de-yum','de-eat'],bananaPeel:['de-crinkle','de-eat','de-yum'],clownHonk:['de-squeak2','de-trumpet'],dolphinJump:['de-dive','de-splash'],elephantTrumpet:['de-trumpet'],fishSwim:['bubble','de-flap'],gooseWaddle:['de-goose'],hedgeCurl:['de-rustle'],boyCheer:['de-cheer','boing'],catMeow:['de-meow'],lionRoar:['de-roar'],mouseSniff:['de-squeak2'],noseSniff:['whoosh','de-sneeze'],sunRise:['de-magic'],phoneRing:['de-phone'],clockAlarm:['de-tick','de-alarm'],fatherWave:['flutter','pop'],paintDrop:['de-fall','de-splat'],eatYogurt:['de-clink','de-yum'],cakeSlice:['de-cutlery','de-eat','de-yum'],xyloMallets:['de-marimba'],yachtSail:['de-waves','de-ship']};
const WM_PICS='data/pics/';   // library pictures used as extra props (book, vegetables)
function wmBuf(n){ if(WM.buf[n]) return WM.buf[n]; const c=ac(); if(!c) return Promise.resolve(null);
  return WM.buf[n]=fetch((/^[sbc]-/.test(n)?'data/pics/animated/sfx/':'data/motion/sfx/')+n+'.mp3').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>decodeSnd(c,b)).then(d=>{ WM.buf[n]=d; return d; }).catch(()=>{ delete WM.buf[n]; return null; }); }   // the promise is replaced by the decoded sound once it is ready
// load the catalog and ONLY the sounds the open lesson's pictures use (called when the words tab opens, after the page is up)
async function wordMotionWarm(vocab){ try{ const cat=await wmLoad(); const need=new Set(); (vocab||[]).forEach(v=>{ const r=wmResolve(v); if(r.t) (WM_SFX[r.t]||[]).concat(r.sfx).forEach(s=>need.add(s)); if(r.item&&r.item.render==='svg'){ (r.item.sfx||[]).forEach(s=>need.add(s)); wmSvgLoad(r.item.svg); } }); need.forEach(wmBuf); }catch(e){} }
const wmPlay=(n,rate)=>{ const b=WM.buf[n]; if(!b||typeof b.then==='function') return; const c=ac(); if(!c) return; try{ const s=c.createBufferSource(); s.buffer=b; if(rate) s.playbackRate.value=rate; s.connect(c.destination); s.start(); }catch(e){} };
const wmW=()=>innerWidth;

// ---- pictures cut into parts (legs, forearm, hands...): an overlay laid exactly over the picture; the real picture is hidden meanwhile ----
const wmPoly=pts=>'polygon('+pts.map(p=>(p[0]*100)+'% '+(p[1]*100)+'%').join(',')+')';
const wmRect=(x0,y0,x1,y1,g)=>{ g=g||0; return [[x0-g,y0-g],[x1+g,y0-g],[x1+g,y1+g],[x0-g,y1+g]]; };   // g = grow a moving part a little over its hole, so no hairline gap shows
// the whole picture EXCEPT the given parts (so a moving part leaves a gap, not a ghost copy)
const wmHoles=holes=>'polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%'+holes.map(h=>','+h.concat([h[0]]).map(p=>(p[0]*100)+'% '+(p[1]*100)+'%').join(',')+',0% 0%').join('')+')';
const wmPJ=()=>WM.pj||(WM.pj=fetch('data/motion/parts/parts.json').then(r=>r.ok?r.json():{}).catch(()=>({})));   // parts cut along the picture's own shape (tools: motion-proto/tools/cut_parts.py): data/motion/parts/<id>/{base,<part>}.png + pivots
function wmNat(el){ return new Promise(ok=>{ if(el.tagName==='IMG'&&el.naturalWidth) return ok({w:el.naturalWidth,h:el.naturalHeight,src:el.currentSrc||el.src});
  const src=el.dataset.src||(el.querySelector('.im')||{}).dataset&&el.querySelector('.im').dataset.src; const i=new Image(); i.onload=()=>ok({w:i.naturalWidth,h:i.naturalHeight,src:i.src}); i.onerror=()=>ok(null); i.src=src; }); }
function wmParts(el,nat){
  const isI=el.tagName==='IMG', wrap=isI?el.parentNode:el, bw=isI?el.offsetWidth:el.clientWidth, bh=isI?el.offsetHeight:el.clientHeight, bl=isI?el.offsetLeft:0, bt=isI?el.offsetTop:0;
  const k=Math.min(bw/nat.w,bh/nat.h), W=nat.w*k, H=nat.h*k;
  const ov=document.createElement('div'); ov.style.cssText=`position:absolute;left:${bl+(bw-W)/2}px;top:${bt+(bh-H)/2}px;width:${W}px;height:${H}px;pointer-events:none;overflow:visible`; wrap.appendChild(ov); WM.ov=ov;
  if(isI) el.style.visibility='hidden'; else { const im=el.querySelector('.im'); if(im){ im.style.visibility='hidden'; WM.hid=im; } }
  const layer=(clip,org,z)=>{ const d=document.createElement('div'); d.style.cssText=`position:absolute;inset:0;background:url("${nat.src}") 0 0/100% 100% no-repeat;${clip?'clip-path:'+clip+';':''}${org?'transform-origin:'+(org[0]*100)+'% '+(org[1]*100)+'%;':''}${z!=null?'z-index:'+z+';':''}`; ov.appendChild(d); return d; };
  const prop=(src,x,y,w,o)=>{ const d=document.createElement('img'); d.src=WM_PICS+src; d.style.cssText=`position:absolute;left:${x*W}px;top:${y*H}px;width:${w*W}px;height:auto;${o||''}`; ov.appendChild(d); return d; };
  // a cut part (data/motion/parts/<id>/<name>.png, same canvas as the picture, so it lines up at 100%): pivot from parts.json
  const part=(id,name,z)=>{ const pv=(WM.pjv&&WM.pjv[id]&&WM.pjv[id].parts[name]||{pivot:[.5,.5]}).pivot; const d=document.createElement('div'); d.style.cssText=`position:absolute;inset:0;background:url("data/motion/parts/${id}/${name}.png") 0 0/100% 100% no-repeat;transform-origin:${pv[0]*100}% ${pv[1]*100}%;${z!=null?'z-index:'+z+';':''}`; ov.appendChild(d); return d; };
  return {ov,W,H,layer,prop,part};
}
const WMM={
  hopOut(el,tl,A){ const w=wmW(); for(let i=0;i<3;i++){ const x=(i+1)*w*.4; tl.call(()=>A('boing')).to(el,{y:-80-i*40,x:x-w*.2,rotation:8,duration:.28,ease:'power2.out'}).to(el,{y:0,x:x,rotation:0,duration:.26,ease:'power2.in'}).to(el,{scaleY:.85,scaleX:1.08,duration:.06,transformOrigin:'50% 100%'}).to(el,{scaleY:1,scaleX:1,duration:.08}); } },
  eaten(el,tl,A){ const bites=[{x:.95,y:.35},{x:.72,y:.6},{x:.48,y:.4},{x:.25,y:.55},{x:.05,y:.5}], arr=[];
    const apply=()=>{ const g=arr.map(b=>`radial-gradient(circle at ${b.x*100}% ${b.y*100}%, transparent ${b.r}%, #000 ${b.r+.4}%)`).join(','); el.style.webkitMaskImage=el.style.maskImage=g||'none'; el.style.webkitMaskComposite='source-in'; el.style.maskComposite='intersect'; };
    bites.forEach((b,i)=>{ const o={x:b.x,y:b.y,r:0}; arr.push(o); const last=i===bites.length-1; tl.call(()=>A('crunch')).to(o,{r:last?110:22,duration:.35,ease:'power1.out',onUpdate:apply}).to(el,{rotation:(i%2?-1:1)*3,duration:.05,yoyo:true,repeat:1},'<'); }); },
  drink(el,tl,A){ const o={v:0}; for(let i=1;i<=3;i++) tl.call(()=>A('gulp')).to(o,{v:i*34,duration:.4,onUpdate:()=>{ el.style.clipPath=`inset(${o.v>=99?100:o.v}% 0 0 0)`; }}).to(el,{y:5,duration:.06,yoyo:true,repeat:1},'<'); tl.set(el,{opacity:0}); },
  swim(el,tl,A){ const w=wmW(); tl.call(()=>A('bubble')).to(el,{x:-30,duration:.2}).to(el,{x:w*.9,duration:1.6,ease:'power1.in'}).call(()=>A('bubble'),null,'-=1.0'); tl.to(el,{rotation:6,duration:.2,yoyo:true,repeat:7,ease:'sine.inOut'},'<').to(el,{y:-30,duration:.8,yoyo:true,repeat:1,ease:'sine.inOut'},'<'); },
  flyAway(el,tl,A){ for(let i=0;i<3;i++) tl.call(()=>A('flap')).to(el,{y:-20,scaleY:.9,duration:.12,yoyo:true,repeat:1}); tl.to(el,{y:-innerHeight*.9,x:wmW()*.35,scale:.5,rotation:12,duration:1.3,ease:'power2.in'},'>-.1'); },
  bounce(el,tl,A){ [1,.7,.45,.25].forEach(k=>{ tl.to(el,{y:-160*k,scaleX:.92,scaleY:1.08,duration:.28*k+.12,ease:'power2.out',transformOrigin:'50% 100%'}).to(el,{y:0,scaleX:1,scaleY:1,duration:.28*k+.12,ease:'power2.in'}).call(()=>A('thud')).to(el,{scaleY:.8,scaleX:1.15,duration:.06}).to(el,{scaleY:1,scaleX:1,duration:.1}); }); },
  shine(el,tl,A){ tl.call(()=>A('chime')).to(el,{rotation:360,scale:1.25,duration:1.1,ease:'power1.inOut'}).call(()=>A('chime')).to(el,{scale:1,duration:.4,ease:'elastic.out(1,.4)'}).set(el,{rotation:0}); },
  driveOut(el,tl,A){ tl.call(()=>A('vroom')).to(el,{x:-14,duration:.05,yoyo:true,repeat:9}).to(el,{x:wmW()*1.1,duration:1,ease:'power2.in'}); },
  hopInPlace(el,tl,A){ for(let i=0;i<2;i++){ tl.call(()=>A('ribbit')).to(el,{y:-110,scaleY:1.1,scaleX:.93,duration:.3,ease:'power2.out',transformOrigin:'50% 100%'}).to(el,{y:0,scaleY:1,scaleX:1,duration:.26,ease:'power2.in'}).to(el,{scaleY:.85,scaleX:1.1,duration:.07}).to(el,{scaleY:1,scaleX:1,duration:.1}).to({}, {duration:.15}); } },
  walkOut(el,tl,A){ tl.to(el,{x:wmW()*.95,duration:2,ease:'none'}); for(let i=0;i<8;i++){ const at=i*.25; tl.call(()=>A('step'),null,at).to(el,{y:-12,rotation:i%2?5:-5,duration:.125,ease:'sine.out'},at).to(el,{y:0,duration:.125,ease:'sine.in'},at+.125); } },
  ring(el,tl,A){ tl.call(()=>A('ring')).to(el,{rotation:12,duration:.06,yoyo:true,repeat:11,transformOrigin:'50% 15%'}).call(()=>A('ring')).to(el,{rotation:-12,duration:.06,yoyo:true,repeat:11}); },
  grow(el,tl,A){ tl.set(el,{scale:.15,transformOrigin:'50% 100%'}).call(()=>A('sprout')).to(el,{scale:1.2,duration:.6,ease:'power2.out'}).to(el,{scale:1,duration:.3,ease:'elastic.out(1,.4)'}); },
  swing(el,tl,A){ tl.call(()=>A('click')).to(el,{transformPerspective:500,rotationY:-65,transformOrigin:'0% 50%',duration:.6,ease:'power2.inOut'}).to({}, {duration:.4}).to(el,{rotationY:0,duration:.5,ease:'power2.inOut'}).call(()=>A('click')); },
  wiggle(el,tl,A){ for(let i=0;i<3;i++){ tl.call(()=>A('squeak')).to(el,{rotation:10,scale:1.1,duration:.1,yoyo:true,repeat:1}).to(el,{rotation:-10,duration:.1,yoyo:true,repeat:1}); } },
  play(el,tl,A){ tl.call(()=>A('chime')).to(el,{rotation:8,y:-8,duration:.15,yoyo:true,repeat:7,ease:'sine.inOut'}); },
  tada(el,tl,A){ tl.call(()=>A('chime')).to(el,{scale:1.3,rotation:-6,duration:.15}).to(el,{rotation:6,duration:.1,yoyo:true,repeat:3}).to(el,{scale:1,rotation:0,duration:.3,ease:'elastic.out(1,.4)'}); },
  rise(el,tl,A){ tl.call(()=>A('whoosh')).to(el,{y:-90,duration:.7,ease:'power2.out'}).to(el,{y:0,duration:.5,ease:'power2.inOut'}); },
  fall(el,tl,A){ tl.call(()=>A('whoosh')).to(el,{y:90,duration:.5,ease:'power2.in'}).to(el,{y:0,duration:.6,ease:'power2.out'}); },
  wave(el,tl,A){ tl.set(el,{transformOrigin:'50% 100%'}); for(let i=0;i<5;i++) tl.call(()=>A('flutter')).to(el,{rotation:i%2?-18:18,duration:.2,ease:'sine.inOut'}); tl.to(el,{rotation:0,duration:.15}); },
  happy(el,tl,A){ for(let i=0;i<2;i++){ tl.call(()=>A('boing')).to(el,{y:-70,duration:.25,ease:'power2.out',transformOrigin:'50% 100%'}).to(el,{y:0,duration:.22,ease:'power2.in'}).to(el,{scaleY:.88,scaleX:1.08,duration:.06}).to(el,{scaleY:1,scaleX:1,duration:.08}); } tl.call(()=>A('chime')).to(el,{rotation:360,duration:.5,ease:'power1.inOut'}).set(el,{rotation:0}); },
  launch(el,tl,A){ tl.call(()=>A('vroom')).to(el,{x:-6,duration:.05,yoyo:true,repeat:9}).to(el,{y:-innerHeight*1.1,scale:.6,duration:1,ease:'power2.in'}); },
  shiver(el,tl,A){ for(let i=0;i<4;i++) tl.call(()=>A('bubble')).to(el,{y:6,x:i%2?5:-5,duration:.12,yoyo:true,repeat:1}).to({}, {duration:.1}); },
  // fingers: 4 fingers cut ALONG their outline (data/motion/parts/hand), each bends at its base, one after the other
  fingers(el,tl,A,X,id){ X.part(id,'base'); const th=['pinky','ring','middle','index'].map(n=>X.part(id,n));
    for(let r=0;r<3;r++) th.forEach((d,i)=>{ const at=r*.5+i*.1; tl.to(d,{rotation:i<2?-14:14,duration:.09,yoyo:true,repeat:1,ease:'sine.inOut'},at).call(()=>A('flutter'),null,at); }); tl.to({}, {duration:.1}); },
  // Ahmed 2026-12-07 list (one motion per picture, drawn from his words) -----------------------------------------------------------------------------
  // ant / ants: the legs scuttle (alternate strips of the lower picture) while the whole ant walks smoothly across, no hopping
  crawl(el,tl,A,X,id){ const ph=id==='ants'?.4:.58, n=id==='ants'?14:8; X.layer(null);   // the whole picture stays underneath, so a moving leg strip never leaves a gap
    for(let i=0;i<n;i++){ const x0=Math.max(0,i/n-.03),x1=Math.min(1,(i+1)/n+.03),d=X.layer(wmPoly(wmRect(x0,ph,x1,1)),[(x0+x1)/2,ph]); tl.to(d,{rotation:i%2?5:-5,y:i%2?2:-2,duration:.14,yoyo:true,repeat:17,ease:'sine.inOut'},0); }
    tl.to(X.ov,{x:Math.min(innerWidth*.8,X.W*2.2),duration:2.6,ease:'none'},0); for(let k=0;k<8;k++) tl.call(()=>A('tiptap'),null,k*.32); },
  // apple / apricot: ragged bites (tooth marks); apple = crisp crunch, apricot = soft chomp
  biteJag(el,tl,A,X,id){ const W=el.offsetWidth||200,H=el.offsetHeight||200,M=Math.max(W,H),snd=/apple/.test(id)?'crunchapple':'chomp',arr=[],bites=[{x:.95,y:.4},{x:.72,y:.62},{x:.48,y:.42},{x:.25,y:.6},{x:.05,y:.5}];
    const grad=(cx,cy,r)=>`radial-gradient(circle at ${cx}px ${cy}px,transparent ${r}px,#000 ${r+.6}px)`;
    const apply=()=>{ const g=[]; arr.forEach(b=>{ g.push(grad(b.x*W,b.y*H,b.r)); if(b.teeth&&b.r>4){ for(let t=0;t<9;t++){ const a=t*Math.PI*2/9+b.s; g.push(grad(b.x*W+Math.cos(a)*b.r*.98,b.y*H+Math.sin(a)*b.r*.98,b.r*.2)); } } });
      el.style.webkitMaskImage=el.style.maskImage=g.join(',')||'none'; el.style.webkitMaskComposite='source-in'; el.style.maskComposite='intersect'; };
    bites.forEach((b,i)=>{ const o={x:b.x,y:b.y,r:0,teeth:false,s:Math.random()*2}; arr.push(o); const last=i===bites.length-1;
      tl.call(()=>A(snd)).to(o,{r:last?M*1.3:M*.2,duration:.35,ease:'power1.out',onUpdate:apply,onComplete:()=>{ o.teeth=!last; apply(); }}).to(el,{rotation:(i%2?-1:1)*3,duration:.05,yoyo:true,repeat:1},'<'); }); },
  // arm: the forearm bends at the elbow while the muscle swells and relaxes
  flex(el,tl,A,X,id){ const base=X.part(id,'base'), fore=X.part(id,'fore'); base.style.transformOrigin='90% 65%';   // the forearm (cut along the arm's outline) bends at the elbow while the whole upper arm swells
    for(let i=0;i<3;i++){ tl.call(()=>A('flex')).to(fore,{rotation:16,duration:.45,ease:'power2.inOut'},i*1.1).to(base,{scale:1.06,duration:.45,ease:'power2.inOut'},i*1.1).to(fore,{rotation:0,duration:.5,ease:'power2.inOut'},i*1.1+.5).to(base,{scale:1,duration:.5,ease:'power2.inOut'},i*1.1+.5); } },
  // arms (two raised arms, each cut as its own piece): both muscles swell one after the other
  flex2(el,tl,A,X,id){ const L=X.part(id,'l'), R=X.part(id,'r');
    for(let i=0;i<3;i++){ tl.call(()=>A('flex')).to(L,{scale:1.08,rotation:-2,duration:.4,ease:'power2.inOut'},i*1.0).to(L,{scale:1,rotation:0,duration:.5},i*1.0+.4).to(R,{scale:1.08,rotation:2,duration:.4,ease:'power2.inOut'},i*1.0+.2).to(R,{scale:1,rotation:0,duration:.5},i*1.0+.6); } },
  // arrow: a bow is DRAWN over the picture, the arrow is pulled back, the string twangs and the arrow shoots out
  bowShot(el,tl,A,X){ const W=X.W,H=X.H, tail={x:.95*W,y:.03*H}, tip={x:.03*W,y:.97*H}, vx=tip.x-tail.x, vy=tip.y-tail.y, vl=Math.hypot(vx,vy), u={x:vx/vl,y:vy/vl}, nn={x:-u.y,y:u.x};
    const s0=.28*vl, B={x:tail.x+u.x*s0,y:tail.y+u.y*s0}, Ln=.5*Math.min(W,H), E1={x:B.x-nn.x*Ln,y:B.y-nn.y*Ln}, E2={x:B.x+nn.x*Ln,y:B.y+nn.y*Ln}, dmax=.3*vl;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('width',W); svg.setAttribute('height',H); svg.style.cssText='position:absolute;left:0;top:0;overflow:visible;z-index:5;opacity:0';
    svg.innerHTML=`<path class="bw" fill="none" stroke="#7a4a1e" stroke-width="${Math.max(5,W*.025)}" stroke-linecap="round"/><path class="bs" fill="none" stroke="#4a2b00" stroke-width="${Math.max(2,W*.008)}"/>`; X.ov.appendChild(svg);
    const bw=svg.querySelector('.bw'), str=svg.querySelector('.bs'), arrow=X.layer(null,null,4), o={s:0,d:0};
    const draw=()=>{ const q={x:B.x-u.x*o.d,y:B.y-u.y*o.d}, f=o.d/dmax, k=Ln*(.55-.5*Math.max(0,f)), C={x:B.x+u.x*k*2,y:B.y+u.y*k*2};   // the limbs bend towards the archer as the string is drawn
      bw.setAttribute('d',`M${E1.x},${E1.y} Q${C.x},${C.y} ${E2.x},${E2.y}`); str.setAttribute('d',`M${E1.x},${E1.y} L${q.x},${q.y} L${E2.x},${E2.y}`); G.set(arrow,{x:u.x*(o.s-o.d),y:u.y*(o.s-o.d)}); };
    draw(); tl.call(()=>A('click')).to(svg,{opacity:1,duration:.25}).to(o,{s:s0,duration:.4,ease:'power2.inOut',onUpdate:draw},'<')
      .call(()=>A('draw')).to(o,{d:dmax,duration:1,ease:'power1.inOut',onUpdate:draw}).to({}, {duration:.25})
      .call(()=>{ A('twang'); A('whoosh'); }).to(o,{d:0,duration:.35,ease:'elastic.out(1.2,.25)',onUpdate:draw}).to(o,{s:s0+innerWidth*1.2,duration:.55,ease:'power2.in',onUpdate:draw},'<'); },
  // babies: the raised hands wave bye-bye one after the other
  byeBye(el,tl,A,X,id){ X.part(id,'base'); const L=['h1','h2','h3','h4','h5','h6'].map(n=>X.part(id,n));   // each raised hand (cut along its outline) waves
    tl.call(()=>A('laugh')); L.forEach((d,i)=>{ tl.to(d,{rotation:i%2?-20:20,duration:.18,yoyo:true,repeat:9,ease:'sine.inOut'},i*.06); }); tl.call(()=>A('flutter'),null,.4); },
  // baby: both arms flap up and down, "pick me up"
  reachArms(el,tl,A,X,id){ X.part(id,'base'); const L=X.part(id,'l'), R=X.part(id,'r');
    tl.call(()=>A('coo')); for(let i=0;i<4;i++){ const at=i*.4, up=i%2===0; tl.to(L,{rotation:up?18:-10,duration:.2,ease:'sine.inOut'},at).to(R,{rotation:up?-18:10,duration:.2,ease:'sine.inOut'},at); if(up) tl.call(()=>A('boing'),null,at+.2); } tl.to([L,R],{rotation:0,duration:.2}); },
  // back: one hand sweeps over his back (rubbing)
  rubBack(el,tl,A,X,id){ X.part(id,'base'); const a=X.part(id,'arm');   // the arm (cut along its outline) sweeps over his back
    tl.call(()=>A('rub')); for(let i=0;i<4;i++) tl.to(a,{rotation:i%2?16:40,duration:.27,ease:'sine.inOut'},i*.27).to(X.ov,{rotation:i%2?-.6:.6,duration:.27},i*.27); tl.to(a,{rotation:0,duration:.3}).to(X.ov,{rotation:0,duration:.2},'<'); },
  // backpack: a book rises out of the top (from behind the bag), wobbles, then slips back in
  bagBook(el,tl,A,X){ const book=X.prop('book.png',.18,.2,.64,'z-index:0'); X.layer(null,[.5,1],1); const base=X.ov.lastChild; G.set(book,{y:X.H*.05,scale:.8,transformOrigin:'50% 100%'});
    tl.call(()=>A('zip')).to(base,{scaleY:1.03,duration:.15,yoyo:true,repeat:1}).call(()=>A('whoosh')).to(book,{y:-X.H*.38,scale:.85,duration:.8,ease:'back.out(1.2)'}).call(()=>A('pop')).to(book,{rotation:-6,duration:.2,yoyo:true,repeat:3}).to({}, {duration:.3}).to(book,{y:X.H*.05,scale:.8,duration:.45,ease:'power2.in'}); },
  // paper bag: vegetables drop in one after another and the bag fills up
  bagFill(el,tl,A,X){ X.layer(null,[.5,.9],3); const base=X.ov.lastChild;
    const items=[['tomato.png',.4,.34,.0,0],['carrot.png',.1,.44,-.08,-62],['cucumber.png',.64,.2,-.1,8],['carrot.png',.28,.42,-.06,-82]];
    items.forEach((it,k)=>{ const im=X.prop(it[0],it[1],-.8,it[2],`z-index:0;transform-origin:50% 50%;`); G.set(im,{rotation:it[4]}); const ty=it[3]*X.H; // lands so that its top sticks out of the bag
      tl.to(im,{y:ty+.8*X.H,duration:.45,ease:'power2.in'},k*.6).call(()=>A('plop'),null,k*.6+.42).to(base,{scaleX:1.025,scaleY:.985,duration:.08,yoyo:true,repeat:1},k*.6+.42); }); },
  // ---- German word pictures (Ahmed 2026-12-08): layers cut from the SVG sources (tools: /mnt/project-files/de-motion/tools/gen_parts.py) ----
  // pink backpack: the front pocket opens and a book slides out of it, wobbles, and slides back in
  packOpen(el,tl,A,X,id){ X.part(id,'base'); const book=X.prop('book.png',.24,.62,.52,'transform-origin:50% 100%'); const pk=X.part(id,'pocket'); G.set(pk,{transformPerspective:500});
    tl.call(()=>A('zip')).to(pk,{rotationX:42,duration:.4,ease:'power2.out'}).call(()=>A('de-cloth')).to(book,{y:-X.H*.62,duration:.8,ease:'back.out(1.1)'}).call(()=>A('pop'))
      .to(book,{rotation:-7,duration:.18,yoyo:true,repeat:3}).to({}, {duration:.2}).to(book,{y:0,rotation:0,duration:.5,ease:'power2.in'}).to(pk,{rotationX:0,duration:.3,ease:'power2.in'}).call(()=>A('pop')); },
  // black car: engine starts and idles (body bobs on its wheels), exhaust puffs, beep-beep, drives off
  carDrive(el,tl,A,X,id){ const body=X.part(id,'base'), wh=X.part(id,'wheels');
    const puff=(d)=>{ const p=document.createElement('div'); p.style.cssText=`position:absolute;left:${-X.W*.03}px;top:${X.H*.78}px;width:${X.H*.16}px;height:${X.H*.16}px;border-radius:50%;background:#cfd3d8;opacity:0`; X.ov.appendChild(p); tl.fromTo(p,{opacity:.85,scale:.4,x:0,y:0},{opacity:0,scale:1.6,x:-X.W*.14,y:-X.H*.1,duration:.7,ease:'power1.out'},d); };
    tl.call(()=>A('de-car-start'),null,0).to(body,{y:-3,duration:.06,yoyo:true,repeat:21,ease:'sine.inOut'},0); [.2,.55,.9,1.25].forEach(puff);
    tl.call(()=>A('de-car-horn'),null,1.35).call(()=>A('de-car-horn'),null,1.75).to(body,{y:-6,duration:.08,yoyo:true,repeat:1},1.35).to(body,{y:-6,duration:.08,yoyo:true,repeat:1},1.75)
      .call(()=>A('de-car-swoosh'),null,2.15).to(X.ov,{x:innerWidth*1.1,duration:1.1,ease:'power2.in'},2.15).to(body,{y:-3,duration:.05,yoyo:true,repeat:21},2.15); },
  // red ball: bounces on the ground only (no spin, no falling from above), lower each time, landings match the recorded bounce sound
  ballBounce(el,tl,A){ G.set(el,{transformOrigin:'50% 100%'}); tl.call(()=>A('de-ballbounce'),null,0)
    .to(el,{scaleY:1.06,scaleX:.96,duration:.08},0).to(el,{y:-120,scaleY:1,scaleX:1,duration:.22,ease:'power2.out'},.08).to(el,{y:0,duration:.3,ease:'power2.in'},.3).to(el,{scaleY:.84,scaleX:1.12,duration:.05},.6).to(el,{scaleY:1,scaleX:1,duration:.06},.65)
    .to(el,{y:-62,duration:.27,ease:'power2.out'},.65).to(el,{y:0,duration:.3,ease:'power2.in'},.92).to(el,{scaleY:.88,scaleX:1.08,duration:.05},1.25).to(el,{scaleY:1,scaleX:1,duration:.06},1.3)
    .to(el,{y:-26,duration:.13,ease:'power2.out'},1.3).to(el,{y:0,duration:.14,ease:'power2.in'},1.43).to(el,{scaleY:.94,scaleX:1.04,duration:.05,yoyo:true,repeat:1},1.57); },
  // chocolate: the wrapper stays at the bottom; the squares are eaten from the top, row by row (snap, hop up, chomp)
  chocoEat(el,tl,A,X,id){ X.part(id,'base'); X.part(id,'rest'); const sq=['t0','t1','t2','t3','u0','u1','u2','u3'].map(n=>X.part(id,n)); X.part(id,'wrap');
    tl.call(()=>A('de-crinkle'),null,0).to(X.ov,{rotation:-3,duration:.2,yoyo:true,repeat:1},0);
    sq.forEach((d,i)=>{ const at=.35+i*.4; tl.call(()=>A('de-snap'),null,at).to(d,{y:-6,rotation:-5,duration:.08},at).to(d,{x:-X.W*.06,y:-X.H*.3,scale:.45,rotation:-25,duration:.22,ease:'power2.in'},at+.08).call(()=>A('chomp'),null,at+.28).to(d,{opacity:0,duration:.06},at+.3); }); },
  // white dog: barks twice (head up, mouth to the sky) while the tail wags all the time
  dogBark(el,tl,A,X,id){ const tail=X.part(id,'tail'); X.part(id,'base'); const head=X.part(id,'head');
    tl.call(()=>A('de-bark'),null,0).to(tail,{rotation:30,duration:.11,yoyo:true,repeat:14,ease:'sine.inOut'},0);
    const arcs=(t)=>{ for(let k=0;k<3;k++){ const d=document.createElement('div'); d.style.cssText=`position:absolute;left:${-X.W*.12}px;top:${X.H*.3}px;width:${X.H*.16}px;height:${X.H*.3}px;border-left:4px solid #8a8f98;border-radius:50%;opacity:0;transform-origin:100% 50%`; X.ov.appendChild(d); tl.fromTo(d,{opacity:.9,scale:.4,x:0},{opacity:0,scale:1.1+k*.35,x:-X.W*(.03+k*.05),duration:.4,ease:'power1.out'},t+.05+k*.07); } };
    arcs(.05); arcs(.85);
    [.05,.85].forEach(t=>tl.to(head,{rotation:-16,x:-X.W*.02,y:-X.H*.03,scale:1.1,duration:.1,ease:'power2.out'},t).to(head,{rotation:-4,x:0,y:0,scale:1,duration:.3},t+.22).to(X.ov,{y:-X.H*.05,duration:.1,yoyo:true,repeat:1},t)); },
  // brown door: opens on its hinge (creak) onto a lit room, waits, closes with a bang
  doorOpen(el,tl,A,X,id){ const room=document.createElement('div'); room.style.cssText='position:absolute;left:4%;top:3%;width:92%;height:94%;border-radius:8%;background:linear-gradient(#fff6cf,#ffd98a)'; X.ov.appendChild(room); const d=X.part(id,'door'); G.set(d,{transformPerspective:800});
    tl.call(()=>A('de-door-open'),null,0).to(d,{rotationY:-74,duration:1.3,ease:'power2.inOut'},0).to(d,{rotationY:-74,duration:.2}).call(()=>A('de-door-close'),null,1.5).to(d,{rotationY:0,duration:1.6,ease:'power2.in'},1.6).to(X.ov,{x:3,duration:.04,yoyo:true,repeat:3},3.25); },
  // green bush: the wind rustles it, each cluster of leaves sways on its own and the berries jiggle
  bushRustle(el,tl,A,X,id){ const c=['L','R','M','B'].map(n=>X.part(id,n)); X.part(id,'base');
    tl.call(()=>A('de-rustle'),null,0); c.forEach((d,i)=>tl.to(d,{rotation:i%2?4:-4,scale:1.03,x:i%2?6:-6,duration:.14+i*.02,yoyo:true,repeat:9,ease:'sine.inOut'},i*.05)); },
    // quark: a spoon comes in, stirs the quark round and round, and leaves
  quarkStir(el,tl,A,X,id){ X.part(id,'base'); const sw=X.part(id,'swirl'); const sp=X.prop('../motion/parts/quark/spoon.png',.46,-.2,.1,'transform-origin:50% 82%;z-index:6'); G.set(sp,{rotation:28,y:-X.H*1.1});
    const o={a:0}; const place=()=>{ G.set(sp,{x:Math.cos(o.a)*X.W*.07,y:Math.sin(o.a)*X.H*.035}); };
    tl.call(()=>A('pop'),null,0).to(sp,{y:0,duration:.5,ease:'power2.out'},0).call(()=>A('de-stir'),null,.5)
      .to(o,{a:Math.PI*4,duration:1.8,ease:'none',onUpdate:place},.5).to(sw,{rotation:-16,duration:.45,ease:'sine.inOut'},.5).to(sw,{rotation:16,duration:.9,ease:'sine.inOut'},.95).to(sw,{rotation:0,duration:.45,ease:'sine.inOut'},1.85)
      .to(sp,{y:-X.H*1.1,x:X.W*.05,duration:.5,ease:'power2.in'},2.4); },
  // rainbow: clouds puff up, then the six colours are painted one after the other (red first), a sparkle at the end
  rainbowDraw(el,tl,A,X,id){ const arcs=[0,1,2,3,4,5].map(i=>X.part(id,'a'+i)); const base=X.part(id,'base');
    tl.call(()=>A('pop'),null,0).from(base,{scale:.2,opacity:0,transformOrigin:'50% 100%',duration:.35,ease:'back.out(1.6)'},0).call(()=>A('de-sparkle'),null,.3);
    arcs.forEach((d,i)=>{ const at=.4+i*.5; G.set(d,{clipPath:'inset(0 100% 0 0)'}); tl.call(()=>A('chime',[1,1.12,1.26,1.41,1.59,1.78][i]),null,at).to(d,{clipPath:'inset(0 0% 0 0)',duration:.48,ease:'power1.inOut'},at); });
    tl.call(()=>A('de-glitter'),null,3.5).to(X.ov,{scale:1.06,duration:.25,yoyo:true,repeat:1,transformOrigin:'50% 100%'},3.5); },
  // salad: a knife chops three times (as the recorded chops land) and the pieces tumble into the bowl
  saladChop(el,tl,A,X,id){ X.part(id,'base'); const L=['leaf1','leaf2','t1','t2','egg','cheese'].map(n=>X.part(id,n)); G.set(L,{opacity:0});
    const cw=.4*X.W, cx=.08*X.W, cy=-.5*X.H, ch=cw*.5;   // cucumber lying above the bowl, 3 slices
    const cu=X.prop('../motion/parts/salad/cuke.png',.08,-.5,.4,'z-index:5'); const kn=X.prop('knife.png',0,0,.2,'transform-origin:80% 20%;z-index:7'); const kw=.2*X.W, kh=kw*1.036;
    const knPos=i=>({x:cx+(i+1)/3*cw-.03*kw, y:cy-kh*.95}); G.set(kn,{x:knPos(0).x,y:knPos(0).y,rotation:-18,opacity:0});
    tl.call(()=>A('de-chop'),null,0).to(kn,{opacity:1,duration:.1},0);
    const clones=[0,1,2].map(i=>{ const c=X.prop('../motion/parts/salad/cuke.png',.08,-.5,.4,'z-index:5;clip-path:inset(0 '+((2-i)/3*100)+'% 0 '+(i/3*100)+'%)'); return c; });
    [.15,.4,.65].forEach((t,i)=>{ const kp=knPos(i); tl.to(kn,{x:kp.x,duration:.08},t-.2).to(kn,{y:kp.y+ch*1.05,rotation:-4,duration:.07,ease:'power2.in'},t-.07).to(kn,{y:kp.y,rotation:-18,duration:.12},t+.02);
      tl.set(cu,{clipPath:`inset(0 0 0 ${(i+1)/3*100}%)`},t); const bx=X.W*.5-(cx+(i+.5)/3*cw);   // the slice that was cut off tumbles into the bowl
      tl.to(clones[i],{x:bx,y:X.H*.75,rotation:25-i*20,opacity:0,duration:.55,ease:'power2.in'},t+.05);
      const pcs=i===0?[0,1]:i===1?[2,3]:[4,5]; pcs.forEach((k,j)=>{ const d=L[k], at=t+.05+j*.12; tl.set(d,{opacity:1,y:-X.H*.55},at).to(d,{y:0,duration:.35,ease:'power2.in'},at).call(()=>A('pop'),null,at+.33).to(d,{scaleY:.93,scaleX:1.04,duration:.06,yoyo:true,repeat:1,transformOrigin:'50% 100%'},at+.35); }); });
    tl.to(kn,{opacity:0,duration:.2},1.1).to(X.ov,{scale:1.05,duration:.2,yoyo:true,repeat:1,transformOrigin:'50% 100%'},1.6); },
  // T-shirt: the two sleeves fold in, then the bottom folds up (cloth sounds), neat little parcel
  foldShirt(el,tl,A,X,id){ X.part(id,'base'); const L=X.part(id,'L'), R=X.part(id,'R'), B=X.part(id,'B'); G.set([L,R,B],{transformPerspective:700});
    tl.call(()=>A('de-cloth'),null,.1).to(L,{rotationY:180,duration:.6,ease:'power2.inOut'},.1).call(()=>A('de-cloth'),null,.9).to(R,{rotationY:-180,duration:.6,ease:'power2.inOut'},.9)
      .call(()=>A('de-cloth'),null,1.8).to(B,{rotationX:-180,duration:.8,ease:'power2.inOut'},1.8).call(()=>A('pop'),null,2.65).to(X.ov,{scale:1.05,duration:.15,yoyo:true,repeat:1,transformOrigin:'50% 50%'},2.65); },
  // skateboard: rolls in place, ollies (nose up, hop, lands with a clack) and rolls off
  skateRoll(el,tl,A){ const w=wmW(); tl.call(()=>A('de-skate'),null,0).to(el,{x:w*.18,duration:.8,ease:'power1.in'},0).to(el,{y:-70,rotation:-14,transformOrigin:'25% 100%',duration:.28,ease:'power2.out'},.8).call(()=>A('whoosh'),null,.8)
    .to(el,{y:0,rotation:0,duration:.25,ease:'power2.in'},1.08).call(()=>A('pop'),null,1.33).to(el,{x:w*1.0,duration:.9,ease:'power2.in'},1.35); },
  // glass of water: lifted to the mouth, three sips (level drops), put down empty
  waterDrink(el,tl,A,X,id){ X.part(id,'base'); const lq=X.part(id,'liquid'); const o={v:0};
    tl.to(X.ov,{y:-X.H*.1,rotation:-8,transformOrigin:'50% 100%',duration:.45,ease:'power2.out'},0);
    for(let i=0;i<3;i++){ const at=.5+i*.75; tl.call(()=>A('gulp'),null,at).to(X.ov,{rotation:-24,duration:.3,ease:'power2.inOut'},at).to(o,{v:i===2?100:28+(i+1)*24,duration:.4,onUpdate:()=>{ lq.style.clipPath=`inset(${o.v}% 0 0 0)`; }},at+.05).to(X.ov,{rotation:-8,duration:.3},at+.4); }
    tl.to(X.ov,{y:0,rotation:0,duration:.4,ease:'power2.inOut'},2.8).call(()=>A('chime'),null,3.1); },
  // zoo animals: elephant swings its trunk and trumpets, giraffe sways its neck and nods (and steps), lion roars
  zooPlay(el,tl,A,X,id){ const el1=X.part(id,'elephant'), tr=X.part(id,'trunk'), gn=X.part(id,'gneck'), gb=X.part(id,'gbody'), li=X.part(id,'lion'); X.part(id,'base');
    tl.call(()=>A('de-trumpet'),null,0).to(tr,{rotation:55,duration:.4,ease:'power2.out'},0).to(el1,{scale:1.05,transformOrigin:'50% 100%',duration:.25,yoyo:true,repeat:1},.35).to(tr,{rotation:0,duration:.4},1.0)
      .call(()=>A('de-squeak2'),null,1.4).to(gn,{rotation:-9,duration:.35,yoyo:true,repeat:3,ease:'sine.inOut'},1.4).to(gb,{y:-3,duration:.18,yoyo:true,repeat:7,ease:'sine.inOut'},1.4).to(gn,{y:-3,duration:.18,yoyo:true,repeat:7,ease:'sine.inOut'},1.4)
      .call(()=>A('de-roar'),null,2.9).to(li,{scale:1.16,rotation:-3,transformOrigin:'50% 80%',duration:.2,ease:'power2.out'},2.9).to(li,{scale:1,rotation:0,duration:.6,ease:'elastic.out(1,.5)'},3.15); },
  // ---- batch 2 (Ahmed 2026-12-08): characters, greeting scenes, colours, numbers, other German words ----
  // boy waves (Hallo) / waves bye and walks away (Tschüss)
  handWave(el,tl,A,X,id){ const pre=X.part(id,'pre'), a1=X.part(id,'a1'), a2=X.part(id,'a2'), post=X.part(id,'post');
    tl.call(()=>A('flutter'),null,0).to(a1,{rotation:20,duration:.2,yoyo:true,repeat:9,ease:'sine.inOut'},0).to(post,{rotation:4,duration:.4,yoyo:true,repeat:4,ease:'sine.inOut'},0).to([pre,a1,a2,post],{y:-X.H*.03,duration:.2,yoyo:true,repeat:1},.1).call(()=>A('boing'),null,.1);
    if(id==='de-tschuess') tl.call(()=>A('whoosh'),null,2.2).to(X.ov,{x:innerWidth*.6,duration:.9,ease:'power2.in'},2.2).to(X.ov,{y:-X.H*.03,duration:.12,yoyo:true,repeat:7},2.2); },
  // "Ich": the hand taps the chest, the head nods, a little hop
  ichTap(el,tl,A,X,id){ const pre=X.part(id,'pre'), a1=X.part(id,'a1'), a2=X.part(id,'a2'), post=X.part(id,'post');
    for(let i=0;i<3;i++){ const at=i*.55; tl.call(()=>A('pop'),null,at+.12).to(a1,{rotation:-12,x:X.W*.04,duration:.12,ease:'power2.out'},at).to(a1,{rotation:0,x:0,duration:.18},at+.12).to(post,{rotation:i%2?-5:5,y:X.H*.01,duration:.15,yoyo:true,repeat:1},at).to([pre,a1,a2,post],{y:-X.H*.025,duration:.12,yoyo:true,repeat:1},at+.28); } },
  // "Du": the first boy points at the second, who hops with joy
  duPoint(el,tl,A,X,id){ const L=['b0pre','b0a1','b0a2','b0post','b1pre','b1a1','b1a2','b1post'].map(n=>X.part(id,n)); const [,,a1,p0,b1pre,b1a1,b1a2,b1post]=L;
    for(let i=0;i<3;i++){ const at=i*.6; tl.call(()=>A('pop'),null,at).to(a1,{x:X.W*.05,duration:.15,ease:'power2.out'},at).to(a1,{x:0,duration:.25},at+.15).to(p0,{rotation:3,duration:.2,yoyo:true,repeat:1},at); }
    tl.call(()=>A('boing'),null,.7).to([b1pre,b1a1,b1a2,b1post],{y:-X.H*.1,duration:.22,ease:'power2.out',yoyo:true,repeat:1},.7).call(()=>A('boing'),null,1.3).to([b1pre,b1a1,b1a2,b1post],{y:-X.H*.1,duration:.22,ease:'power2.out',yoyo:true,repeat:1},1.3); },
  // greeting scenes: each shows the time of day, the little clock's hour hand moves to the time
  greetMorning(el,tl,A,X,id){ X.ov.style.overflow='hidden'; X.ov.style.borderRadius='6.5%'; const g=n=>X.part(id,n), sky=g('sky'),rays=g('rays'),sun=g('sun'),land=g('land'),roo=g('rooster'),dawn=g('dawn'),clk=g('clk'),hh=g('hh'),bd=g('border');
    G.set([rays,sun],{y:X.H*.4}); G.set(dawn,{opacity:.65}); G.set(hh,{rotation:-60});
    tl.call(()=>A('whoosh'),null,0).to([rays,sun],{y:0,duration:2.2,ease:'power1.out'},0).to(dawn,{opacity:0,duration:2.2},0).to(hh,{rotation:0,duration:2.2,ease:'power1.inOut'},0).to(rays,{rotation:25,duration:3.6,ease:'none'},0)
      .call(()=>A('de-crow'),null,1.5).to(roo,{scale:1.08,rotation:-5,transformOrigin:'50% 100%',duration:.35,ease:'power2.out'},1.5).to(roo,{scale:1,rotation:0,duration:.5,ease:'elastic.out(1,.5)'},2.4); },
  greetDay(el,tl,A,X,id){ X.ov.style.overflow='hidden'; X.ov.style.borderRadius='6.5%'; const g=n=>X.part(id,n), sky=g('sky'),sun=g('sun'),cloud=g('cloud'),land=g('land'),house=g('house'),tree=g('tree'),birds=g('birds'),clk=g('clk'),hh=g('hh'),bd=g('border');
    G.set(hh,{rotation:-90}); G.set(birds,{x:-X.W*.35});
    tl.to(hh,{rotation:0,duration:2.4,ease:'power1.inOut'},0).to(sun,{rotation:360,duration:3.4,ease:'none'},0).to(sun,{scale:1.1,duration:.8,yoyo:true,repeat:3,ease:'sine.inOut'},0).to(cloud,{x:X.W*.3,duration:3.4,ease:'none'},0)
      .call(()=>A('de-chirp'),null,.4).to(birds,{x:X.W*1.2,duration:2.6,ease:'none'},.3).to(birds,{y:-X.H*.04,duration:.3,yoyo:true,repeat:7,ease:'sine.inOut'},.3).call(()=>A('de-chirp'),null,1.6).to(tree,{rotation:3,duration:.5,yoyo:true,repeat:5,ease:'sine.inOut'},0); },
  greetEvening(el,tl,A,X,id){ X.ov.style.overflow='hidden'; X.ov.style.borderRadius='6.5%'; const g=n=>X.part(id,n), sky=g('sky'),sun=g('sun'),sea=g('sea'),glint=g('glint'),dusk=g('dusk'),palm=g('palm'),clk=g('clk'),hh=g('hh'),bd=g('border');
    G.set(dusk,{opacity:0}); G.set(hh,{rotation:-90});
    tl.call(()=>A('de-waves'),null,0).to(sun,{y:X.H*.3,duration:3.2,ease:'power1.in'},0).to(dusk,{opacity:.5,duration:3.2},0).to(hh,{rotation:0,duration:3.2,ease:'power1.inOut'},0).to(glint,{scaleX:1.25,duration:.4,yoyo:true,repeat:7,ease:'sine.inOut'},0).to(palm,{rotation:1.8,duration:.8,yoyo:true,repeat:3,ease:'sine.inOut',transformOrigin:'50% 100%'},0); },
  greetNight(el,tl,A,X,id){ X.ov.style.overflow='hidden'; X.ov.style.borderRadius='6.5%'; const g=n=>X.part(id,n), bg=g('bg'),moon=g('moon'),stars=g('stars'),room=g('room'),zzz=g('zzz'),clk=g('clk'),hh=g('hh'),bd=g('border');
    G.set(zzz,{opacity:0}); G.set(hh,{rotation:-60});
    tl.call(()=>A('de-lullaby'),null,0).to(hh,{rotation:0,duration:2.2,ease:'power1.inOut'},0).to(moon,{scale:1.12,duration:.9,yoyo:true,repeat:3,ease:'sine.inOut'},0).to(stars,{opacity:.35,scale:1.08,duration:.45,yoyo:true,repeat:7,ease:'sine.inOut'},0)
      .to(room,{scaleY:1.02,duration:.8,yoyo:true,repeat:3,ease:'sine.inOut'},0);
    for(let i=0;i<3;i++) tl.fromTo(zzz,{opacity:0,y:X.H*.05},{opacity:1,y:-X.H*.06,duration:.8,ease:'power1.out'},i*1.1).to(zzz,{opacity:0,duration:.3},i*1.1+.8); },
  // colour clouds: puff up and float
  cloudPuff(el,tl,A){ tl.call(()=>A('pop')).to(el,{scale:1.18,y:-14,duration:.25,ease:'power2.out'}).to(el,{scale:1,x:18,y:0,duration:.8,ease:'sine.inOut'}).to(el,{x:-18,y:-10,duration:.9,ease:'sine.inOut'}).call(()=>A('chime'),null,'-=.4').to(el,{x:0,y:0,scale:1,duration:.6,ease:'elastic.out(1,.5)'}); },
  // numbers: the number pops and that many stars burst around it, one per beat (zero: a "nothing" wobble)
  numBurst(el,tl,A,X,id){ const N={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10}[id]||0; const num=X.layer(null,[.5,1]);
    tl.call(()=>A('boing')).from(num,{scale:.6,duration:.4,ease:'back.out(2)'}); if(!N){ tl.to(num,{rotation:-8,duration:.1,yoyo:true,repeat:5},.4); return; }
    for(let i=0;i<N;i++){ const a=-Math.PI/2+(i/N)*Math.PI*2, r=Math.max(X.W,X.H)*.42, st=document.createElement('div'); const sz=Math.min(X.W,X.H)*.16;
      st.style.cssText=`position:absolute;left:${X.W/2-sz/2}px;top:${X.H/2-sz/2}px;width:${sz}px;height:${sz}px;background:#f6cf4a;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);opacity:0;z-index:7`; X.ov.appendChild(st);
      const at=.45+i*.17; tl.call(()=>A('chime',1+i*.07),null,at).fromTo(st,{opacity:1,scale:.2,x:0,y:0},{opacity:1,scale:1,x:Math.cos(a)*r,y:Math.sin(a)*r,duration:.3,ease:'back.out(2)'},at).to(st,{opacity:0,duration:.3},at+.55); } },
  // yoghurt: the cup wobbles like jelly
  jelly(el,tl,A){ G.set(el,{transformOrigin:'50% 100%'}); for(let i=0;i<3;i++) tl.call(()=>A('plop')).to(el,{scaleY:.86,scaleX:1.1,duration:.1}).to(el,{scaleY:1.06,scaleX:.96,duration:.14}).to(el,{scaleY:1,scaleX:1,duration:.2,ease:'elastic.out(1,.4)'}); tl.call(()=>A('chime')); },
  // xylophone: the seven bars hop one after another, each with its own note (do re mi fa sol la si)
  // colour drop falls to the ground and splats («تش»)
  paintDrop(el,tl,A,X,id){ const sp=X.part(id,'splat'), dr=X.part(id,'drop',3); G.set(sp,{scale:0,opacity:0}); G.set(dr,{y:-X.H*.75,opacity:1});
    for(let i=0;i<2;i++){ tl.to(dr,{y:0,duration:.42,ease:'power2.in'}).call(()=>A('de-splat')).set(dr,{opacity:0}).set(sp,{opacity:1,scale:0}).to(sp,{scale:1.15,duration:.22,ease:'power3.out'}).to(sp,{scale:1,duration:.4,ease:'elastic.out(1,.4)'}).to(sp,{scale:1.04,duration:.3,yoyo:true,repeat:1,ease:'sine.inOut'}); if(i===0) tl.to(sp,{opacity:0,scale:.85,duration:.35,delay:.2}).set(dr,{opacity:1,y:-X.H*.75}); } },
  // yoghurt: spoon scoops it and brings it to the mouth, three spoonfuls
  eatYogurt(el,tl,A,X,id){ X.part(id,'cup'); const yg=X.part(id,'yog'), sc=X.part(id,'scoop',6), sp=X.part(id,'spoon',5); G.set(sc,{opacity:0}); 
    const H=X.H, W=X.W; sc.style.transformOrigin=sp.style.transformOrigin; G.set([sp,sc],{rotation:-18,x:W*.04,y:-H*.03});
    for(let i=0;i<3;i++){ tl.to([sp,sc],{rotation:6,x:0,y:H*.02,duration:.35,ease:'power2.inOut'}).call(()=>A('de-clink')).set(sc,{opacity:1}).to(yg,{y:(i+1)*H*.045,scaleX:1-(i+1)*.05,scaleY:1-(i+1)*.1,duration:.2},'<')
      .to([sp,sc],{x:-W*.16,y:-H*.2,rotation:-34,duration:.55,ease:'power2.out'}).call(()=>A('de-yum')).to([sp,sc],{x:-W*.18,y:-H*.22,rotation:-24,duration:.12,yoyo:true,repeat:1}).set(sc,{opacity:0})
      .to([sp,sc],{x:W*.04,y:-H*.03,rotation:-18,duration:.35,ease:'power2.inOut'}); } },
  // cake: a wedge is cut, lifted and eaten
  cakeSlice(el,tl,A,X,id){ X.part(id,'plate'); X.part(id,'cake'); const w=X.part(id,'wedge',3), H=X.H, W=X.W;
    tl.call(()=>A('de-cutlery')).to(w,{x:W*.1,y:H*.06,rotation:6,duration:.45,ease:'power2.out'}).to(w,{x:W*.02,y:-H*.42,rotation:-14,scale:.8,duration:.6,ease:'power2.inOut'}).call(()=>A('de-eat')).to(w,{scale:.55,x:W*.0,y:-H*.5,duration:.25,yoyo:true,repeat:1}).call(()=>A('de-yum')).to(w,{scale:0,opacity:0,duration:.25}).to({}, {duration:.3}); },
  // xylophone: two real mallets strike the bars one after another
  xyloMallets(el,tl,A,X,id){ X.part(id,'base'); const rates=[1,1.122,1.26,1.335,1.498,1.682,1.888], bars=[0,1,2,3,4,5,6].map(i=>X.part(id,'b'+i)); const mL=X.part(id,'mL',5), mR=X.part(id,'mR',5), H=X.H;
    G.set(mL,{rotation:0}); G.set(mR,{rotation:0}); const hit=(px,i)=>{ const dx=70+56*i-px; return Math.asin(Math.max(-.98,Math.min(.98,dx/196)))*180/Math.PI; };
    const rest={L:-36,R:36};
    for(let i=0;i<7;i++){ const L=i<4, m=L?mL:mR, px=L?170:310, a=hit(px,i)-(L?rest.L:rest.R), up=a+(L?-14:14);
      tl.to(m,{rotation:up,duration:.18,ease:'power2.out'}).to(m,{rotation:a,duration:.09,ease:'power3.in'}).call(()=>A('de-marimba',rates[i])).to(bars[i],{y:H*.025,duration:.06},'<').to(bars[i],{y:0,duration:.25,ease:'bounce.out'}).to(m,{rotation:up,duration:.12},'<'); }
    tl.to([mL,mR],{rotation:0,duration:.4,ease:'power2.inOut'}); },
  // yacht: waves roll, boat rocks, sail billows, flag flutters, then sails away
  yachtSail(el,tl,A,X,id){ const bk=X.part(id,'back'), bt=X.part(id,'boat'), sl=X.part(id,'sails'), fl=X.part(id,'flag'), fr=X.part(id,'front',6), W=X.W;
    const boat=[bt,sl,fl]; tl.call(()=>A('de-waves'),null,0).to(boat,{rotation:4,y:3,duration:.55,yoyo:true,repeat:5,ease:'sine.inOut'},0).to(fr,{x:6,duration:.55,yoyo:true,repeat:5,ease:'sine.inOut'},0).to(bk,{x:-6,duration:.55,yoyo:true,repeat:5,ease:'sine.inOut'},0)
      .to(sl,{scaleX:1.06,duration:.4,yoyo:true,repeat:6,ease:'sine.inOut'},0).to(fl,{rotation:12,duration:.2,yoyo:true,repeat:13,ease:'sine.inOut'},0)
      .call(()=>A('de-ship'),null,3.2).to(boat,{x:W*.9,rotation:2,duration:1.4,ease:'power2.in'},3.2); },
  // ---- batch 4: every remaining German word, own drawing + meaning-based motion
  iceLick(el,tl,A,X,id){ const cone=X.part(id,'cone'), c2=X.part(id,'sc2'), c1=X.part(id,'sc1'), dr=X.part(id,'drip'), tg=X.part(id,'tongue',5), H=X.H, W=X.W; G.set(tg,{opacity:0});
    for(let i=0;i<3;i++){ tl.set(tg,{opacity:1,x:W*.12,y:H*.1,rotation:0}).to(tg,{x:-W*.02,y:-H*.22,rotation:-12,duration:.35,ease:'power1.inOut'}).call(()=>A('de-yum')).to(c1,{scale:1-(i+1)*.2,y:(i+1)*H*.025,duration:.3},'<').to(tg,{x:W*.12,y:H*.1,duration:.3}).set(tg,{opacity:0}); if(i===1) tl.to(dr,{y:H*.14,scaleY:1.25,duration:.5,ease:'power1.in'},'<').to(dr,{opacity:0,duration:.15}); }
    tl.call(()=>A('de-eat')).to([c1,c2],{rotation:-4,duration:.12,yoyo:true,repeat:1}); },
  bananaPeel(el,tl,A,X,id){ const fr=X.part(id,'fruit'), pl=X.part(id,'peelL',3), pr=X.part(id,'peelR',3), st=X.part(id,'stem',4), H=X.H; const o={v:0};
    tl.call(()=>A('de-crinkle')).to(pl,{rotation:-52,duration:.7,ease:'power2.out'}).to(pr,{rotation:52,duration:.7,ease:'power2.out'},'<.1');
    for(let i=1;i<=3;i++) tl.call(()=>A('de-eat')).to(o,{v:i*26,duration:.3,onUpdate:()=>{ fr.style.clipPath=`inset(${o.v}% 0 0 0)`; }}).to(st,{y:i*H*.09,duration:.3},'<').to([pl,pr],{y:i*H*.02,duration:.3},'<').call(()=>A('de-yum')); tl.set(st,{opacity:0}); },
  clownHonk(el,tl,A,X,id){ const body=X.part(id,'body'), face=X.part(id,'face'), hair=X.part(id,'hair'), bow=X.part(id,'bow'), hat=X.part(id,'hat'), nose=X.part(id,'nose',5), H=X.H;
    for(let i=0;i<3;i++){ tl.call(()=>A('de-squeak2',1+i*.12)).to(nose,{scale:1.7,duration:.1,ease:'power2.out'}).to(face,{scaleY:.96,duration:.1},'<').to(nose,{scale:1,duration:.3,ease:'elastic.out(1,.4)'}).to(face,{scaleY:1,duration:.2},'<').to(hair,{rotation:i%2?6:-6,duration:.15,yoyo:true,repeat:1},'<').to(bow,{scale:1.15,duration:.1,yoyo:true,repeat:1},'<'); }
    tl.call(()=>A('de-trumpet')).to(hat,{y:-H*.3,rotation:40,duration:.35,ease:'power2.out'}).to(hat,{y:0,rotation:0,duration:.4,ease:'bounce.out'}); },
  dolphinJump(el,tl,A,X,id){ const bk=X.part(id,'back'), d=X.part(id,'dolphin'), dp=X.part(id,'drops',4), fr=X.part(id,'front',6), W=X.W, H=X.H; G.set(dp,{opacity:0}); G.set(d,{x:-W*.45,y:H*.35,rotation:-50});
    tl.to([bk,fr],{x:8,duration:.5,yoyo:true,repeat:5,ease:'sine.inOut'},0).call(()=>A('de-dive'),null,.1).to(d,{x:-W*.02,y:-H*.1,rotation:-8,duration:.7,ease:'power2.out'},.1).to(d,{x:W*.4,y:H*.4,rotation:55,duration:.7,ease:'power2.in'}).call(()=>A('de-splash'),null,'-=.2')
      .set(dp,{opacity:1,x:W*.3,y:0,scale:.4}).to(dp,{y:-H*.2,scale:1,duration:.3,ease:'power2.out'}).to(dp,{y:H*.1,opacity:0,duration:.35,ease:'power2.in'}).to({}, {duration:.3}); },
  elephantTrumpet(el,tl,A,X,id){ const body=X.part(id,'body'), ear=X.part(id,'ear'), head=X.part(id,'head'), tusk=X.part(id,'tusk'), tr=X.part(id,'trunk',5);
    tl.call(()=>A('de-trumpet'),null,.1).to(tr,{rotation:118,duration:.5,ease:'power2.out'},.1).to([head,tusk],{rotation:-5,duration:.5},.1).to(ear,{rotation:-14,duration:.12,yoyo:true,repeat:7,ease:'sine.inOut'},.2).to(body,{y:-4,duration:.1,yoyo:true,repeat:5},.4).to(tr,{rotation:0,duration:.6,ease:'power2.inOut'},1.5).to([head,tusk],{rotation:0,duration:.5},1.5); },
  fishSwim(el,tl,A,X,id){ const tail=X.part(id,'tail'), body=X.part(id,'body'), fin=X.part(id,'fin'), bub=X.part(id,'bub',4), W=X.W, H=X.H; G.set(bub,{opacity:0});
    tl.call(()=>A('bubble'),null,0).to(tail,{rotation:20,duration:.14,yoyo:true,repeat:17,ease:'sine.inOut'},0).to([tail,body,fin],{x:W*.75,y:-H*.05,duration:2.4,ease:'power1.in'},0).to([tail,body,fin],{y:H*.06,duration:.8,yoyo:true,repeat:2,ease:'sine.inOut'},0).to(fin,{rotation:8,duration:.2,yoyo:true,repeat:11},0)
      .set(bub,{opacity:1,y:0,x:0},.2).to(bub,{y:-H*.3,x:W*.08,opacity:0,duration:1.2,ease:'power1.out'},.2).call(()=>A('de-flap'),null,1.2); },
  gooseWaddle(el,tl,A,X,id){ const legs=X.part(id,'legs'), body=X.part(id,'body'), neck=X.part(id,'neck'), W=X.W; G.set([legs,body],{transformOrigin:'50% 92%'});
    tl.to([legs,body],{rotation:8,duration:.22,yoyo:true,repeat:9,ease:'sine.inOut'},0).to([legs,body,neck],{x:W*.12,duration:2.2,ease:'none'},0).call(()=>A('de-goose'),null,.3).to(neck,{rotation:22,scaleY:1.08,duration:.35,yoyo:true,repeat:1},.3).to(neck,{rotation:-6,duration:.3,yoyo:true,repeat:1},1.2).to(neck,{rotation:22,duration:.3,yoyo:true,repeat:1},1.7); },
  hedgeCurl(el,tl,A,X,id){ const sp=X.part(id,'spikes'), body=X.part(id,'body'), feet=X.part(id,'feet'), W=X.W; G.set([sp,body,feet],{transformOrigin:'55% 70%'});
    tl.call(()=>A('de-rustle'),null,0).to(sp,{scale:1.1,duration:.15,yoyo:true,repeat:5},0).to(body,{x:-3,duration:.08,yoyo:true,repeat:9},0)
      .to(feet,{opacity:0,duration:.2},1).to(body,{scaleX:.7,x:W*.1,duration:.35,ease:'power2.in'},1).to(sp,{scale:1.12,duration:.35},1).call(()=>A('de-rustle'),null,1.4).to([sp,body],{rotation:360,x:'+='+W*.35,duration:1.1,ease:'power1.inOut'},1.4); },
  boyCheer(el,tl,A,X,id){ const legs=X.part(id,'legs'), body=X.part(id,'body'), aL=X.part(id,'armL'), aR=X.part(id,'armR'), head=X.part(id,'head'), H=X.H; const grp=[body,aL,aR,head];
    tl.call(()=>A('de-cheer'),null,0).to(aL,{rotation:125,duration:.3,ease:'back.out(2)'},0).to(aR,{rotation:-125,duration:.3,ease:'back.out(2)'},0);
    for(let i=0;i<3;i++) tl.call(()=>A('boing',1+i*.1),null,.4+i*.5).to(grp,{y:-H*.1,duration:.22,ease:'power2.out'},.4+i*.5).to(legs,{scaleY:.9,transformOrigin:'50% 100%',duration:.22},.4+i*.5).to(grp,{y:0,duration:.22,ease:'power2.in'},.62+i*.5).to(legs,{scaleY:1,duration:.22},.62+i*.5);
    tl.to(head,{rotation:8,duration:.12,yoyo:true,repeat:5},.4); },
  catMeow(el,tl,A,X,id){ const tail=X.part(id,'tail'), body=X.part(id,'body'), head=X.part(id,'head'), mo=X.part(id,'mouth',5); G.set(mo,{scaleY:0,transformOrigin:'50% 0%'});
    tl.to(tail,{rotation:18,duration:.35,yoyo:true,repeat:7,ease:'sine.inOut'},0).to([head,mo],{rotation:-8,y:-6,duration:.3},.2).to(mo,{scaleY:1,duration:.15},.4).call(()=>A('de-meow'),null,.4).to(mo,{scaleY:.5,duration:.2,yoyo:true,repeat:5},.6).to(mo,{scaleY:0,duration:.15},1.9).to([head,mo],{rotation:0,y:0,duration:.3},1.9); },
  lionRoar(el,tl,A,X,id){ const mane=X.part(id,'mane'), head=X.part(id,'head'), jaw=X.part(id,'jaw',5); G.set(jaw,{scaleY:0,transformOrigin:'50% 0%'}); const g=[mane,head,jaw];
    tl.call(()=>A('de-roar'),null,.1).to(jaw,{scaleY:1,duration:.3,ease:'power2.out'},.1).to(g,{scale:1.1,duration:.3},.1).to(g,{x:6,duration:.06,yoyo:true,repeat:15},.45).to(mane,{scale:1.16,duration:.2,yoyo:true,repeat:3},.5).to(jaw,{scaleY:0,duration:.3},1.8).to(g,{scale:1,x:0,duration:.3},1.8); },
  mouseSniff(el,tl,A,X,id){ const tail=X.part(id,'tail'), body=X.part(id,'body'), head=X.part(id,'head'), ear=X.part(id,'ear',4), nose=X.part(id,'nose',5), W=X.W, all=[tail,body,head,ear,nose];
    tl.to(ear,{rotation:-12,duration:.12,yoyo:true,repeat:7},0).to(nose,{scale:1.3,duration:.1,yoyo:true,repeat:9},0).to(head,{rotation:-5,duration:.3,yoyo:true,repeat:3},0).to(tail,{rotation:10,duration:.25,yoyo:true,repeat:5},0).call(()=>A('de-squeak2',1.3),null,.6)
      .to(all,{x:-W*.9,duration:.9,ease:'power2.in'},1.4).to(all,{y:-6,duration:.09,yoyo:true,repeat:9},1.4); },
  noseSniff(el,tl,A,X,id){ const face=X.part(id,'face'), nose=X.part(id,'nose',3), fl=X.part(id,'flower',4), pol=X.part(id,'pollen',5), W=X.W, H=X.H; G.set(pol,{opacity:0});
    tl.to(fl,{x:W*.27,y:-H*.2,rotation:-20,duration:.5,ease:'power2.out'},0);
    for(let i=0;i<3;i++) tl.call(()=>A('whoosh',1.8),null,.5+i*.35).to(nose,{scale:1.1,duration:.12,yoyo:true,repeat:1},.5+i*.35).to(fl,{rotation:-8+i*-6,duration:.15,yoyo:true,repeat:1},.5+i*.35);
    tl.call(()=>A('de-sneeze'),null,1.7).to(face,{rotation:-5,duration:.2},1.5).to([face,nose],{rotation:6,y:H*.02,duration:.1},1.75).to(nose,{scale:1.2,duration:.1},1.75).set(pol,{opacity:1,x:0,y:0},1.75).to(pol,{x:W*.2,y:H*.18,opacity:0,duration:.6},1.75).to([face,nose],{rotation:0,y:0,scale:1,duration:.3},2); },
  sunRise(el,tl,A,X,id){ const rays=X.part(id,'rays'), sun=X.part(id,'sun'), hill=X.part(id,'hill',5), H=X.H; G.set([rays,sun],{y:H*.45});
    tl.call(()=>A('de-magic'),null,0).to([rays,sun],{y:0,duration:1.3,ease:'power2.out'},0).to(rays,{rotation:90,duration:3,ease:'none'},0).to(sun,{scale:1.08,duration:.4,yoyo:true,repeat:3,ease:'sine.inOut'},1.3).to(rays,{scale:1.1,duration:.4,yoyo:true,repeat:3},1.3); },
  phoneRing(el,tl,A,X,id){ const body=X.part(id,'body'), scr=X.part(id,'scr'), wl=X.part(id,'wl'), wr=X.part(id,'wr'); G.set([wl,wr],{opacity:0}); G.set(wl,{transformOrigin:'100% 50%'}); G.set(wr,{transformOrigin:'0% 50%'});
    tl.call(()=>A('de-phone'),null,0).to([body,scr],{rotation:5,duration:.06,yoyo:true,repeat:39,ease:'none'},0).to(scr,{scale:1.1,duration:.2,yoyo:true,repeat:9},0);
    for(let i=0;i<4;i++) tl.set([wl,wr],{opacity:1,scale:.7},i*.7).to([wl,wr],{scale:1.15,opacity:0,duration:.6},i*.7); },
  clockAlarm(el,tl,A,X,id){ const legs=X.part(id,'legs'), bl=X.part(id,'bellL'), br=X.part(id,'bellR'), face=X.part(id,'face'), hh=X.part(id,'hh'), mh=X.part(id,'mh');
    tl.call(()=>A('de-tick'),null,0).to(mh,{rotation:720,duration:1.6,ease:'power1.inOut'},0).to(hh,{rotation:60,duration:1.6,ease:'power1.inOut'},0).call(()=>A('de-alarm'),null,1.7).to([bl],{rotation:-16,x:-4,duration:.07,yoyo:true,repeat:21},1.7).to([br],{rotation:16,x:4,duration:.07,yoyo:true,repeat:21},1.7).to([face,legs,hh,mh],{x:3,duration:.05,yoyo:true,repeat:30},1.7); },
  fatherWave(el,tl,A,X,id){ const legs=X.part(id,'legs'), body=X.part(id,'body'), aL=X.part(id,'armL'), head=X.part(id,'head'), aR=X.part(id,'armR'), ht=X.part(id,'heart',5), H=X.H, W=X.W; G.set(ht,{opacity:0});
    tl.call(()=>A('flutter'),null,.1).to(aR,{rotation:-14,duration:.2,yoyo:true,repeat:8,ease:'sine.inOut'},.1).to(head,{rotation:4,duration:.4,yoyo:true,repeat:3},.1).to(aL,{rotation:-4,duration:.4,yoyo:true,repeat:3},.1)
      .call(()=>A('pop'),null,1).set(ht,{opacity:1,y:0,scale:.3},1).to(ht,{y:-H*.08,scale:1.1,duration:.8,ease:'power2.out'},1).to(ht,{opacity:0,duration:.3},1.7); },
  xyloPlay(el,tl,A,X,id){ const cx=[.115,.25,.385,.52,.656,.79,.92], hw=.065, rates=[1,1.122,1.26,1.335,1.498,1.682,1.888], rs=cx.map(c=>wmRect(c-hw,0,c+hw,.78));
    X.layer(wmHoles(rs)); const bars=rs.map((r,i)=>X.layer(wmPoly(r),[cx[i],.4]));
    cx.forEach((c,i)=>{ const at=i*.38; tl.call(()=>A('chime',rates[i]),null,at).to(bars[i],{y:-X.H*.06,duration:.12,ease:'power2.out'},at).to(bars[i],{y:0,duration:.2,ease:'bounce.out'},at+.12); });
    X.layer(wmPoly(wmRect(0,.78,1,1))); },
  // yacht: rocks on the waves, then sails off
  rockBoat(el,tl,A){ G.set(el,{transformOrigin:'50% 90%'}); tl.call(()=>A('de-waves'),null,0).to(el,{rotation:6,y:4,duration:.5,yoyo:true,repeat:5,ease:'sine.inOut'},0).call(()=>A('whoosh'),null,2.6).to(el,{x:innerWidth*.9,rotation:3,duration:1.3,ease:'power2.in'},2.6); }
};
// put the picture back (after the motion, once the word has been said): a picture that left the screen fades back in
// NEVER CLIP A MOVING PICTURE (Ahmed 2026-12-10): while a motion plays, every ancestor of the picture that clips (overflow hidden/clip/auto, e.g. the keyboard-open picture box) is set to overflow:visible, and put back afterwards. The picture's own size/layout is unchanged. Guard: tools/check/anim_noclip.py
function wmUnclip(el){ wmReclip(); const L=[]; for(let n=el&&el.parentElement;n&&n!==document.body&&n!==document.documentElement;n=n.parentElement){ if(n.id==='lesson'||n.id==='app') break; const cs=getComputedStyle(n); if(/hidden|clip/.test(cs.overflowX+cs.overflowY)){ L.push([n,n.style.overflow,n.style.overflowX,n.style.overflowY,n.style.contain]); n.style.setProperty('overflow','visible','important'); } } WM.clip=L; }
function wmReclip(){ (WM.clip||[]).forEach(([n,o,x,y])=>{ n.style.removeProperty('overflow'); if(o) n.style.overflow=o; }); WM.clip=null; }
function wordMotionReset(fade){ wmReclip(); const el=WM.el; if(WM.tl){ WM.tl.kill(); WM.tl=null; } if(WM.ov){ WM.ov.remove(); WM.ov=null; } if(WM.hid){ WM.hid.style.visibility=''; WM.hid=null; }
  if(!el) return; WM.el=null; G.killTweensOf(el); G.set(el,{clearProps:'transform,opacity,clipPath,visibility'}); el.style.webkitMaskImage=el.style.maskImage=''; el.style.webkitMaskComposite=el.style.maskComposite='';
  if(fade&&anim) G.fromTo(el,{opacity:0},{opacity:1,duration:.35}); }
const WM_PARTS=new Set(['iceLick','bananaPeel','clownHonk','dolphinJump','elephantTrumpet','fishSwim','gooseWaddle','hedgeCurl','boyCheer','catMeow','lionRoar','mouseSniff','noseSniff','sunRise','phoneRing','clockAlarm','fatherWave','paintDrop','eatYogurt','cakeSlice','xyloMallets','yachtSail','handWave','ichTap','duPoint','greetMorning','greetDay','greetEvening','greetNight','numBurst','xyloPlay','packOpen','carDrive','chocoEat','dogBark','doorOpen','bushRustle','quarkStir','rainbowDraw','saladChop','foldShirt','waterDrink','zooPlay','fingers','crawl','flex','flex2','bowShot','byeBye','reachArms','rubBack','bagBook','bagFill']);
// run motion type t on element el (the picture <img>, or a stage <div> with data-src); id = the picture id (some motions differ per picture). Resolves when over (never longer than 5 s)
// iPhone silent switch mutes WebAudio unless the page audio session is "playback" and a silent <audio> is playing (same logic as de-motion/sonnet/src/audio.js); done once, inside the tap that starts a motion
let WM_UNL=false; function wmUnlock(){ if(WM_UNL) return; WM_UNL=true; try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){} try{ const a=document.createElement('audio'); a.setAttribute('playsinline',''); a.loop=true; a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; a.play().catch(()=>{}); window._wmKeep=a; }catch(e){} }
async function wmRun(t,el,id,xs){ wmUnlock(); if(!WMM[t]) return; wordMotionReset(false); wmUnclip(el);
  await Promise.all((WM_SFX[t]||[]).concat(xs||[]).map(wmBuf)); WM.el=el; let X=null;
  if(WM_PARTS.has(t)){ const nat=await wmNat(el); if(!nat) return; WM.pjv=await wmPJ(); const pj=WM.pjv[id]; if(pj) await Promise.all(['base',...Object.keys(pj.parts)].map(n=>new Promise(ok=>{ const i=new Image(); i.onload=i.onerror=ok; i.src=`data/motion/parts/${id}/${n}.png`; }))); X=wmParts(el,nat); if(t==='bagFill'||t==='bagBook') await Promise.all([...X.ov.querySelectorAll('img')].map(i=>i.decode&&i.decode().catch(()=>0))); }
  return new Promise(ok=>{ const tl=G.timeline({onComplete:ok}); WM.tl=tl; try{ WMM[t](el,tl,wmPlay,X,id); }catch(e){ console.warn('motion',e); ok(); } setTimeout(ok,5000); }); }
// ---- animated items drawn as own SVG parts + GSAP (render:'svg', data/pics/animated/svg/<file>.js builds window.ANIM_SVG[key]={svg(),build(root,A)}); the item's still frame is the picture on screen, the SVG is laid exactly over it ----
const WM_SVGJS={};
const wmSvgLoad=n=>WM_SVGJS[n]||(WM_SVGJS[n]=new Promise(ok=>{ const s=document.createElement('script'); s.src='data/pics/animated/svg/'+n+'.js'; s.onload=()=>ok(window.ANIM_SVG); s.onerror=()=>ok(null); document.head.appendChild(s); }));
async function wmSvgRun(it,el){ wmUnlock(); const [lib]=await Promise.all([wmSvgLoad(it.svg),Promise.all((it.sfx||[]).map(wmBuf))]); const d=lib&&lib[it.key]; if(!d) return; wordMotionReset(false); wmUnclip(el); WM.el=el;
  const nat=await wmNat(el); if(!nat) return; const X=wmParts(el,nat), c=it.crop||[0,0,1,1];
  const root=document.createElement('div'); root.style.cssText='position:absolute;inset:0;overflow:visible;pointer-events:none'; X.ov.appendChild(root); root.innerHTML=d.svg();
  const s=root.querySelector('svg'), fw=X.W/(c[2]-c[0]), fh=X.H/(c[3]-c[1]); s.setAttribute('width',fw); s.setAttribute('height',fh); s.style.cssText=`position:absolute;left:${-c[0]*fw}px;top:${-c[1]*fh}px;overflow:visible`;
  return new Promise(ok=>{ const tl=d.build(root,wmPlay); WM.tl=tl; tl.eventCallback('onComplete',ok); tl.play(0); setTimeout(ok,10500); }); }
// the reward: resolves when the movement is over
async function wordMotion(v,img){ if(!anim||!img||!v||!G) return;
  if(typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.id==='en-al') return;   // Ahmed 2026-12-07: English AL pictures are cut from the book, so they never move
  if(/^al-u\d+l\d+-/.test(String(v.img||'').split('/').pop())) return;
  const cat=await wmLoad().catch(()=>null); if(!cat) return; const r=wmResolve(v); if(r.item&&r.item.render==='svg') return wmSvgRun(r.item,img); if(!r.t||!WMM[r.t]) return; return wmRun(r.t,img,r.id,r.sfx); }   // only here: after the word is written right (vWin), never anywhere else
// ===== German vocab batch 5 (2026-12-08): Fluent pictures (MIT) + lively motions: anticipation, squash & stretch, particles (crumbs, drops, stars, confetti, bubbles, sound arcs). Sounds = Mixkit (data/motion/CREDITS.md)
const WFX={
  star:c=>`<path d="M0-9L2.6-2.8 9.4-2.8 3.9 1.2 6 8 0 3.9-6 8-3.9 1.2-9.4-2.8-2.6-2.8Z" fill="${c}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>`,
  drop:c=>`<path d="M0-9C4-3 6 0 6 3A6 6 0 0 1-6 3C-6 0-4-3 0-9Z" fill="${c}"/><ellipse cx="-2" cy="2" rx="1.4" ry="2.4" fill="#fff" opacity=".7"/>`,
  crumb:c=>`<path d="M-6-4L2-7 7-1 4 6-5 5Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width=".8"/>`,
  heart:c=>`<path d="M0 8C-9 1-8-7-3-7-1-7 0-5 0-4 0-5 1-7 3-7 8-7 9 1 0 8Z" fill="${c}" stroke="#fff" stroke-width="1.2"/>`,
  note:c=>`<path d="M-3 6a3.2 2.6 0 1 1 0-.2V-8l9 2.4v4l-6.5-1.6V6Z" fill="${c}" stroke="#fff" stroke-width=".8"/>`,
  bubble:()=>`<circle r="8" fill="#dff4ff" fill-opacity=".45" stroke="#5ab8f0" stroke-width="1.6"/><circle cx="-3" cy="-3" r="2" fill="#fff"/>`,
  puff:c=>`<g fill="${c}" opacity=".9"><circle cx="-4" cy="1" r="5"/><circle cx="3" cy="-1" r="6"/><circle cx="1" cy="4" r="4.5"/></g>`,
  conf:c=>`<rect x="-5" y="-2.5" width="10" height="5" rx="1.2" fill="${c}"/>`,
  leaf:c=>`<path d="M-7 3C-6-5 2-8 8-7 7 0 1 6-7 3Z" fill="${c}"/><path d="M-6 2L6-6" stroke="rgba(0,0,0,.2)" stroke-width="1"/>`,
  arc:c=>`<path d="M-3-8Q6 0-3 8" fill="none" stroke="#5a3a10" stroke-width="5" stroke-linecap="round" opacity=".35"/><path d="M-3-8Q6 0-3 8" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
  spark:c=>`<path d="M0-10V-3M0 3V10M-10 0H-3M3 0H10" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`,
};
const CONF=['#ff5a5f','#ffc93c','#4cc9f0','#7bd389','#b388ff','#ff8fab'];
// one particle (inline svg) in the overlay, centred at (x,y) = fractions of the picture, size s = fraction of the picture width
function wfx(X,k,c,x,y,s,z){ const d=document.createElement('div'), px=s*X.W; d.style.cssText=`position:absolute;left:${x*X.W-px/2}px;top:${y*X.H-px/2}px;width:${px}px;height:${px}px;pointer-events:none;opacity:0;z-index:${z==null?20:z}`;
  d.innerHTML=`<svg viewBox="-10 -10 20 20" style="width:100%;height:100%;display:block;overflow:visible">${WFX[k](c)}</svg>`; X.ov.appendChild(d); return d; }
// burst: n particles fly out from (x,y) between angles a0..a1 (90 = up), then fall (g) and fade
function wburst(X,tl,at,k,cols,x,y,n,o){ o=o||{}; const a0=o.a0==null?0:o.a0, a1=o.a1==null?360:o.a1, sp=o.sp||.4, s=o.s||.07, g=o.g==null?.3:o.g, dur=o.dur||.85;
  for(let i=0;i<n;i++){ const a=(a0+(a1-a0)*(n>1?i/(n-1):.5)+(Math.random()-.5)*18)*Math.PI/180, r=sp*(.55+Math.random()*.6), d=wfx(X,k,cols[i%cols.length],x,y,s*(.7+Math.random()*.6),o.z);
    const dx=Math.cos(a)*r*X.W, dy=-Math.sin(a)*r*X.W;
    tl.set(d,{opacity:1,scale:.3,rotation:Math.random()*90},at).to(d,{x:dx,duration:dur,ease:'power2.out'},at).to(d,{y:dy,duration:dur*.5,ease:'power2.out'},at).to(d,{y:dy+g*X.H,duration:dur*.5,ease:'power2.in'},at+dur*.5)
      .to(d,{scale:1,rotation:'+=200',duration:dur,ease:'none'},at).to(d,{opacity:0,duration:.25},at+dur-.25); } }
// rising particles (bubbles, notes, hearts, smoke): from (x,y) float up and fade
function wrise(X,tl,at,k,cols,x,y,n,o){ o=o||{}; for(let i=0;i<n;i++){ const t=at+i*(o.gap||.18), d=wfx(X,k,cols[i%cols.length],x+(Math.random()-.5)*(o.w||.1),y,(o.s||.08)*(.8+Math.random()*.4),o.z);
    tl.set(d,{opacity:1,scale:.4},t).to(d,{y:-(o.h||.45)*X.H,x:(Math.random()-.5)*X.W*.15,scale:1.1,duration:o.dur||1,ease:'sine.out'},t).to(d,{opacity:0,duration:.3},t+(o.dur||1)-.3); } }
// sound arcs: 3 arcs pulse outwards from (x,y); dir 1 = to the right, -1 = to the left
function warcs(X,tl,at,x,y,dir,rep,c,s){ s=s||.1; for(let k=0;k<3;k++){ const d=wfx(X,'arc',c||'#fff',x+dir*k*s*.55,y,s*(1+k*.45)); if(dir<0) d.firstChild.style.transform='scaleX(-1)';
    for(let r=0;r<(rep||2);r++){ const t=at+r*.45+k*.07; tl.to(d,{opacity:1,duration:.06},t).to(d,{opacity:0,duration:.22},t+.2); } } }
// squash & stretch helpers on one element (origin at its feet)
const wsquash=(tl,el,at,k)=>tl.to(el,{scaleY:1-.18*(k||1),scaleX:1+.12*(k||1),duration:.14,ease:'power2.out'},at).to(el,{scaleY:1,scaleX:1,duration:.3,ease:'elastic.out(1,.45)'},at+.14);
function wjump(tl,el,at,h,o){ o=o||{}; tl.to(el,{scaleY:.82,scaleX:1.12,duration:.13,ease:'power2.out'},at).to(el,{y:-h,scaleY:1.1,scaleX:.93,rotation:o.rot||0,duration:.3,ease:'power2.out'},at+.13)
  .to(el,{y:0,scaleY:1,scaleX:1,rotation:0,duration:.26,ease:'power2.in'},at+.43).to(el,{scaleY:.84,scaleX:1.12,duration:.07},at+.69).to(el,{scaleY:1,scaleX:1,duration:.3,ease:'elastic.out(1,.4)'},at+.76); return at+1.06; }
// bites with tooth marks on a layer (mask), crumbs fly from each bite
function wbites(X,tl,at,el,bites,snd,A,cols,gap){ const W=X.W,H=X.H,M=Math.max(W,H),arr=[];
  const grad=(cx,cy,r)=>`radial-gradient(circle at ${cx}px ${cy}px,transparent ${r}px,#000 ${r+.6}px)`;
  const apply=()=>{ const g=[]; arr.forEach(b=>{ g.push(grad(b.x*W,b.y*H,b.r)); if(b.r>4&&b.r<M) for(let t=0;t<7;t++){ const a=t*Math.PI*2/7+b.s; g.push(grad(b.x*W+Math.cos(a)*b.r*.95,b.y*H+Math.sin(a)*b.r*.95,b.r*.26)); } });
    el.style.webkitMaskImage=el.style.maskImage=g.join(',')||'none'; el.style.webkitMaskComposite='source-in'; el.style.maskComposite='intersect'; };
  bites.forEach((b,i)=>{ const o={x:b[0],y:b[1],r:0,s:i*.7}; arr.push(o); const t=at+i*(gap||.55);
    tl.call(()=>A(snd),null,t).to(o,{r:M*(b[2]||.2),duration:.16,ease:'power2.out',onUpdate:apply},t).to(el,{rotation:(i%2?-1:1)*4,scale:.97,duration:.07,yoyo:true,repeat:1},t);
    wburst(X,tl,t+.05,'crumb',cols,b[0],b[1],6,{sp:.25,s:.05,g:.35,dur:.6}); }); return at+bites.length*(gap||.55); }
const wcf=(X,tl,at,x,y,n)=>wburst(X,tl,at,'conf',CONF,x==null?.5:x,y==null?.4:y,(n||16)+8,{a0:15,a1:165,sp:.75,s:.085,g:.7,dur:1.3});
const wstars=(X,tl,at,n,c)=>{ for(let i=0;i<(n||5);i++){ const a=i/(n||5)*Math.PI*2, d=wfx(X,'star',c||'#ffd23f',.5+Math.cos(a)*.52,.5+Math.sin(a)*.5,.11); tl.set(d,{opacity:1,scale:0},at+i*.06).to(d,{scale:1.2,rotation:180,duration:.35,ease:'back.out(3)'},at+i*.06).to(d,{scale:0,opacity:0,duration:.3},at+i*.06+.5); } };
function wEat(X,tl,A,id,cfg){ const P=X.layer(null,[.5,.9]); G.set(P,{transformOrigin:'50% 90%'});
  tl.to(P,{y:-X.H*.06,rotation:-4,duration:.25,ease:'power2.out'},0).to(P,{y:0,rotation:0,duration:.2,ease:'power2.in'},.25);
  const t=wbites(X,tl,.5,P,cfg.b,cfg.snd,A,cfg.c,cfg.gap); tl.call(()=>A('de-yum'),null,t).to(P,{scale:0,duration:.3,ease:'back.in(2)'},t); wstars(X,tl,t+.05,6); return t+.6; }
Object.assign(WMM,{
  fApple(el,tl,A,X,id){ wEat(X,tl,A,id,{snd:'de-bite-crunch',c:['#e2343c','#fff1d0','#ffe9b0'],b:[[1.05,.45,.24],[.82,.18,.22],[.8,.75,.24],[.52,.48,.3]]}); },
  fPizza(el,tl,A,X,id){ wEat(X,tl,A,id,{snd:'de-bite-crisp',c:['#ffd27a','#e8443a','#f0b060'],b:[[1.02,1.02,.24],[.8,.78,.22],[.6,.55,.25],[.38,.35,.3]]}); },
  fCheese(el,tl,A,X,id){ wEat(X,tl,A,id,{snd:'de-bite-soft',gap:.42,c:['#ffd84a','#ffe98a'],b:[[1.05,.55,.2],[.85,.3,.19],[.86,.82,.2],[.6,.55,.24],[.3,.55,.3]]}); },
  fBread(el,tl,A,X,id){ wEat(X,tl,A,id,{snd:'de-bite-crisp',c:['#c98a4a','#f3d7a6'],b:[[1.05,.6,.24],[.82,.32,.24],[.8,.82,.24],[.5,.55,.3]]}); },
  // birthday cake: flames flicker, a puff of air blows them out, smoke, party horn + confetti
  fCake(el,tl,A,X,id){ X.part(id,'base'); const fl=X.part(id,'flames',3); G.set(fl,{transformOrigin:'50% 22%'});
    tl.to(fl,{scaleY:1.15,scaleX:.92,duration:.12,yoyo:true,repeat:5,ease:'sine.inOut'},0).call(()=>A('de-blow'),null,.75);
    const pf=wfx(X,'puff','#ffffff',-.05,.12,.18); tl.set(pf,{opacity:.95,scale:.4},.75).to(pf,{x:X.W*.6,scale:1.4,opacity:0,duration:.7,ease:'power1.out'},.75);
    tl.to(fl,{skewX:-25,x:X.W*.03,duration:.2},.8).to(fl,{scale:0,opacity:0,duration:.25},1.05);
    [.3,.5,.7].forEach((x,i)=>wrise(X,tl,1.15+i*.05,'puff',['#d9dde3'],x,.08,2,{s:.07,h:.3,dur:.9,gap:.2}));
    tl.call(()=>A('de-partyhorn'),null,1.9).to(X.ov,{scale:1.06,duration:.15,yoyo:true,repeat:1},1.9); wcf(X,tl,1.95,.5,.3,22); tl.call(()=>A('de-bday-cheer'),null,2.4); },
  // clown: honk-honk on the nose (it squeezes), then the circus horn, head wobbles, confetti
  fClown(el,tl,A,X,id){ const b=X.part(id,'base'), n=X.part(id,'nose',3), both=[b,n]; G.set(both,{transformOrigin:'50% 95%'}); G.set(n,{transformOrigin:`${WM.pjv[id].parts.nose.pivot[0]*100}% ${WM.pjv[id].parts.nose.pivot[1]*100}%`});
    for(let i=0;i<2;i++){ const t=.2+i*.5; tl.call(()=>A('de-clown-nose'),null,t).to(n,{scale:2.4,duration:.1,ease:'power2.out'},t).to(n,{scale:1,duration:.35,ease:'elastic.out(1,.35)'},t+.18).to(b,{scaleY:.94,duration:.08,yoyo:true,repeat:1},t); }
    tl.call(()=>A('de-clown-horns'),null,1.3).to(both,{rotation:10,duration:.13,yoyo:true,repeat:5,ease:'sine.inOut'},1.3); wjump(tl,both,2.1,X.H*.15); wcf(X,tl,2.4,.5,.25,20); },
  // dolphin: crouch, leap with a somersault (whistle), splash back down
  fDolphin(el,tl,A,X,id){ const P=X.layer(null,[.5,.55]); tl.call(()=>A('de-fish-jump'),null,.1).to(P,{y:X.H*.06,scaleY:.9,duration:.15},0).to(P,{y:-X.H*.45,rotation:-360,scaleY:1,duration:.75,ease:'power2.out'},.15)
      .call(()=>A('de-dolphin-whistle'),null,.55).to(P,{y:0,rotation:-360,duration:.5,ease:'power2.in'},.9).set(P,{rotation:0},1.4).call(()=>A('de-splash'),null,1.35);
    wburst(X,tl,1.38,'drop',['#5ab8f0','#a8dcff','#2f8de4'],.5,.95,16,{a0:30,a1:150,sp:.6,s:.1,g:.5,dur:.9}); wjump(tl,P,1.45,0);
    wrise(X,tl,1.6,'bubble',['#fff'],.45,.6,5,{s:.08,h:.4}); tl.call(()=>A('de-dolphin-whistle',1.15),null,2.2).to(P,{rotation:8,duration:.15,yoyo:true,repeat:3},2.2); },
  // fish: tail flicks fast, the fish swims a loop inside its box, bubbles rise
  fFish(el,tl,A,X,id){ const b=X.part(id,'base'), t=X.part(id,'tail'), F=[b,t]; G.set(F,{transformOrigin:'50% 50%'});
    tl.call(()=>A('de-fish-move'),null,0).to(t,{rotation:22,duration:.12,yoyo:true,repeat:23,ease:'sine.inOut'},0);
    tl.to(F,{x:-X.W*.22,y:-X.H*.1,rotation:-8,duration:.7,ease:'sine.inOut'},0).to(F,{x:X.W*.15,y:X.H*.08,rotation:6,duration:.8,ease:'sine.inOut'},.7).to(F,{x:0,y:0,rotation:0,duration:.6,ease:'sine.inOut'},1.5);
    tl.call(()=>A('bubble'),null,.4).call(()=>A('bubble',1.2),null,1.4); wrise(X,tl,.3,'bubble',['#fff'],.08,.42,6,{s:.08,h:.5,gap:.28}); tl.to(F,{scale:1.1,duration:.12,yoyo:true,repeat:1},2.2); wstars(X,tl,2.3,5,'#7fd4ff'); },
  // hedgehog: sniffs, curls up and rolls away and back, pops open
  fHedge(el,tl,A,X,id){ const P=X.layer(null,[.5,.6]);
    tl.call(()=>A('de-sniff'),null,0).to(P,{rotation:-4,duration:.12,yoyo:true,repeat:5,transformOrigin:'80% 90%'},0);
    tl.call(()=>A('de-rustle'),null,.9).to(P,{scaleX:.72,scaleY:.72,borderRadius:'50%',duration:.2},.9).to(P,{x:X.W*.3,rotation:360,duration:.6,ease:'power1.inOut'},1.1).to(P,{x:-X.W*.1,rotation:-60,duration:.6,ease:'power1.inOut'},1.7).to(P,{x:0,rotation:0,duration:.3},2.3);
    tl.call(()=>A('de-spring'),null,2.6).to(P,{scaleX:1,scaleY:1,duration:.4,ease:'elastic.out(1,.4)'},2.6); wburst(X,tl,2.6,'leaf',['#7bc96f','#e0a040'],.5,.9,8,{a0:20,a1:160,sp:.45,s:.07}); },
  // cat: tail swishes, stretches, meows, hearts float up
  fCat(el,tl,A,X,id){ const tt=X.part(id,'tail'), b=X.part(id,'base',2), F=[b,tt]; G.set(F,{transformOrigin:'50% 98%'});
    tl.to(tt,{rotation:-18,duration:.35,yoyo:true,repeat:7,ease:'sine.inOut'},0).to(F,{scaleX:1.1,scaleY:.9,duration:.4,ease:'sine.inOut'},.2).to(F,{scaleX:1,scaleY:1,duration:.4,ease:'elastic.out(1,.5)'},.6);
    tl.call(()=>A('de-meow'),null,1.1).to(b,{rotation:-5,duration:.15,yoyo:true,repeat:1,transformOrigin:'70% 90%'},1.1); warcs(X,tl,1.1,.0,.25,-1,2,'#fff',.11); wrise(X,tl,1.6,'heart',['#ff6b8b','#ff9ab0'],.3,.2,3,{s:.09,h:.35}); },
  // mouse: sniff-sniff, squeaks with little hops, scurries off and back
  fMouse(el,tl,A,X,id){ const P=X.layer(null,[.5,.95]); G.set(P,{transformOrigin:'20% 90%'});
    tl.to(P,{rotation:-5,duration:.08,yoyo:true,repeat:7},0); [0,1,2].forEach(i=>{ const t=.8+i*.3; tl.call(()=>A('de-mouse-squeak',1+i*.12),null,t).to(P,{y:-X.H*.08,duration:.1,yoyo:true,repeat:1},t); warcs(X,tl,t,.02,.3,-1,1,'#fff',.08); });
    tl.call(()=>A('whoosh'),null,1.8).to(P,{x:-X.W*.3,duration:.3,ease:'power2.in'},1.8).to(P,{x:X.W*.12,duration:.35,ease:'power1.inOut'},2.1).to(P,{x:0,duration:.25,ease:'back.out(2)'},2.45); for(let k=0;k<6;k++) tl.to(P,{y:-X.H*.03,duration:.05,yoyo:true,repeat:1},1.8+k*.12); },
  // sun: rises, rays turn, it glows and smiles, sparkles, birds chirp
  fSun(el,tl,A,X,id){ const r=X.part(id,'rays'), f=X.part(id,'base',2); G.set([r,f],{y:X.H*.4,opacity:0});
    tl.call(()=>A('de-sparkle-whoosh'),null,0).to([r,f],{y:0,opacity:1,duration:.9,ease:'back.out(1.4)'},0).to(r,{rotation:200,duration:3.2,ease:'power1.out'},0).to(f,{scale:1.1,duration:.35,yoyo:true,repeat:3,ease:'sine.inOut'},.9);
    tl.call(()=>A('de-chirp'),null,1.2); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, d=wfx(X,'spark','#fff3a0',.5+Math.cos(a)*.58,.5+Math.sin(a)*.58,.1); tl.set(d,{opacity:1,scale:0},1+i*.08).to(d,{scale:1.2,duration:.25},1+i*.08).to(d,{opacity:0,scale:.3,duration:.3},1.3+i*.08); } },
  // phone: rings (the receiver rattles, arcs), then it is picked up
  fPhone(el,tl,A,X,id){ const b=X.part(id,'base'), r=X.part(id,'receiver',3); tl.call(()=>A('de-toyphone'),null,0);
    for(let i=0;i<10;i++){ const t=i*.1; tl.to(r,{y:-X.H*.05,rotation:i%2?4:-4,duration:.05},t).to(r,{y:0,duration:.05},t+.05).to(b,{x:i%2?3:-3,duration:.05},t); }
    warcs(X,tl,0,-.04,.3,-1,2,'#fff',.13); warcs(X,tl,0,1.04,.3,1,2,'#fff',.13); tl.to(b,{x:0,duration:.05},1);
    for(let i=0;i<8;i++){ const t=1.3+i*.1; tl.to(r,{y:-X.H*.05,rotation:i%2?4:-4,duration:.05},t).to(r,{y:0,duration:.05},t+.05); }
    tl.call(()=>A('pop'),null,2.3).to(r,{y:-X.H*.35,x:-X.W*.08,rotation:-25,duration:.4,ease:'back.out(2)'},2.3); wstars(X,tl,2.5,5); tl.to(r,{y:0,x:0,rotation:0,duration:.35,ease:'power2.in'},3.1).call(()=>A('click'),null,3.45); },
  // yacht: waves roll, the boat rocks, sails forward and back, wind lines
  fYacht(el,tl,A,X,id){ const w=X.part(id,'water',3), b=X.part(id,'base',2); G.set(b,{transformOrigin:'50% 85%'}); tl.call(()=>A('de-waves'),null,0);
    tl.to(w,{x:X.W*.05,duration:.5,yoyo:true,repeat:5,ease:'sine.inOut'},0).to(b,{rotation:7,y:X.H*.02,duration:.5,yoyo:true,repeat:5,ease:'sine.inOut'},0).to(b,{x:X.W*.2,duration:1.4,ease:'sine.inOut'},.4).to(b,{x:0,duration:1.2,ease:'sine.inOut'},1.8);
    warcs(X,tl,.4,-.05,.35,1,3,'#fff',.13); tl.call(()=>A('de-ship'),null,1.5); wburst(X,tl,1.6,'drop',['#a8dcff','#ffffff'],.3,.85,8,{a0:60,a1:150,sp:.3,s:.05,g:.3}); },
  // water: the glass is drunk in three gulps (the water level goes down), bubbles, "aah"
  fWater(el,tl,A,X,id){ X.part(id,'base'); const lq=X.part(id,'liquid',2); const b=WM.pjv[id]; const o={v:0};
    const top=.2, bot=.98; for(let i=1;i<=3;i++){ const t=.2+(i-1)*.6; tl.call(()=>A('gulp'),null,t).to(o,{v:i/3,duration:.4,ease:'power1.inOut',onUpdate:()=>{ lq.style.clipPath=`inset(${(top+(bot-top)*o.v)*100}% 0 0 0)`; }},t).to(X.ov,{y:-4,duration:.08,yoyo:true,repeat:1},t);
      wrise(X,tl,t,'bubble',['#fff'],.5,.85,2,{s:.06,h:.4,gap:.15}); }
    tl.call(()=>A('chime'),null,2.1).to(X.ov,{scale:1.06,duration:.15,yoyo:true,repeat:1},2.1); wstars(X,tl,2.1,5,'#7fd4ff'); },
  // zoo: the elephant toots, the giraffe stretches its neck, the lion roars, then all hop together
  fZoo(el,tl,A,X,id){ const e=X.part(id,'el'), g=X.part(id,'gi',1), l=X.part(id,'li',2); G.set([e,g,l],{transformOrigin:'50% 100%'});
    tl.call(()=>A('de-elephant-horn'),null,0).to(e,{rotation:-10,duration:.15,yoyo:true,repeat:3},0); warcs(X,tl,0,.05,.55,-1,2,'#fff',.09);
    tl.call(()=>A('boing'),null,.8).to(g,{scaleY:1.18,duration:.3,ease:'power2.out'},.8).to(g,{scaleY:1,duration:.4,ease:'elastic.out(1,.4)'},1.1);
    tl.call(()=>A('de-roar'),null,1.6).to(l,{scale:1.25,duration:.15,ease:'back.out(3)'},1.6).to(l,{x:3,duration:.05,yoyo:true,repeat:9},1.75).to(l,{scale:1,duration:.3},2.25); warcs(X,tl,1.65,.98,.6,1,2,'#fff',.09);
    [e,g,l].forEach((p,i)=>wjump(tl,p,2.6+i*.12,X.H*.15)); wcf(X,tl,2.8,.5,.3,14); },
});
['fApple','fBanana','fPizza','fCheese','fBread','fChoco','fIce','fCake','fClown','fDolphin','fElephant','fFish','fGoose','fDog','fHedge','fBoy','fCat','fLion','fMouse','fNose','fOrange','fSun','fPhone','fClock','fYacht','fSalad','fQuark','fWater','fZoo'].forEach(t=>WM_PARTS.add(t));
Object.assign(WM_SFX,{fApple:['de-bite-crunch','de-yum'],fBanana:['de-bite-soft','de-yum'],fPizza:['de-bite-crisp','de-yum'],fCheese:['de-bite-soft','de-yum'],fBread:['de-bite-crisp','de-yum'],fChoco:['de-snap','de-bite-choc','de-yum'],fIce:['de-bite-soft','de-yum'],
  fCake:['de-blow','de-partyhorn','de-bday-cheer'],fClown:['de-clown-nose','de-clown-horns'],fDolphin:['de-fish-jump','de-dolphin-whistle','de-splash'],fElephant:['de-elephant-horn','de-splash','thud'],fFish:['de-fish-move','bubble'],fGoose:['step','de-goose'],fDog:['de-bark'],
  fHedge:['de-sniff','de-rustle','de-spring'],fBoy:['de-kid-cheer','boing'],fCat:['de-meow'],fLion:['de-roar'],fMouse:['de-mouse-squeak','whoosh'],fNose:['de-sniff','de-sneeze'],fOrange:['thud','de-drip','de-wand'],fSun:['de-sparkle-whoosh','de-chirp'],
  fPhone:['de-toyphone','pop','click'],fClock:['de-tick','de-alarm-bell'],fYacht:['de-waves','de-ship'],fSalad:['de-rustle','plop','de-yum'],fQuark:['de-stir','pop','de-yum'],fWater:['gulp','chime'],fZoo:['de-elephant-horn','boing','de-roar']});

// ===== German vocab batch 6 (2026-12-09, Ahmed's notes on batch 5): eat only the inside (peel/wrapper stay), lick+melt, knife salad, stir in the bowl, animals call first then walk off the screen on moving legs (no jumping), lion opens its mouth, clock hands turn then ring, orange wedge cut + squeezed, boy waves bye-bye and laughs, father kisses the boy (heart), yogurt spoonfuls lower the level
Object.assign(WFX,{
  mouth:()=>`<path d="M-8-3Q0-6 8-3Q7.5 7 0 9Q-7.5 7-8-3Z" fill="#5a1020"/><path d="M-5 5.2Q0 2.4 5 5.2Q3 8.8 0 8.9Q-3 8.8-5 5.2Z" fill="#ff6b8b"/><path d="M-6.6-3.7L-5.3 1.4-3.9-4.3ZM6.6-3.7L5.3 1.4 3.9-4.3Z" fill="#fff"/><path d="M-4.6 7.9L-3.8 4.6-2.8 8.5ZM4.6 7.9L3.8 4.6 2.8 8.5Z" fill="#fff"/>`,
  tongue:()=>`<path d="M10-5.5Q0-7.5-7.5-3.2Q-10.5 0-7.5 3.2Q0 7.5 10 5.5Z" fill="#ff7d96" stroke="#e0566f" stroke-width=".7"/><path d="M9-.2Q0 .6-5 .2" stroke="#e0566f" stroke-width="1" fill="none" stroke-linecap="round"/><ellipse cx="-3" cy="-2.6" rx="2.6" ry=".9" fill="#fff" opacity=".5"/>`,
  puddle:c=>`<ellipse cy="0" rx="10" ry="2.6" fill="${c}" stroke="rgba(0,0,0,.08)" stroke-width=".4"/><ellipse cx="-3" cy="-.8" rx="3" ry=".7" fill="#fff" opacity=".7"/>`,
  slice:()=>`<circle r="8" fill="#3f9a45"/><circle r="6.4" fill="#d8f5a0"/><g fill="#a5d977"><circle cx="-2" cy="-1.3" r="1.1"/><circle cx="2" cy="-1.3" r="1.1"/><circle cx="0" cy="2.2" r="1.1"/></g>`,
  blob:()=>`<path d="M-7 3Q-8-4-2-5Q1-9 4-5Q9-4 7 3Q0 6-7 3Z" fill="#fffdf8" stroke="#eadfd6" stroke-width=".8"/>`,
  ha:c=>`<text x="0" y="4" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="900" font-size="9" fill="${c}" stroke="#fff" stroke-width="1.4" paint-order="stroke">ha</text>`,
});
// a full-size svg over the picture, coordinates in picture pixels (X.W x X.H)
function wfull(X,inner,z){ const d=document.createElement('div'); d.style.cssText=`position:absolute;inset:0;pointer-events:none;z-index:${z==null?1:z}`; d.innerHTML=`<svg viewBox="0 0 ${X.W} ${X.H}" style="width:100%;height:100%;display:block;overflow:visible">${inner}</svg>`; X.ov.appendChild(d); return d; }
const wPivot=(d,p)=>G.set(d,{transformOrigin:`${p[0]*100}% ${p[1]*100}%`});
const wPv=(id,n)=>WM.pjv[id].parts[n].pivot;
const wOffLeft=X=>-(X.ov.getBoundingClientRect().right+40);
// walk off to the left on moving legs: the body bobs a little each step, legs swing in turn (no jumping)
function wWalkOff(X,tl,A,at,body,legs,o){ const n=o.steps||8, st=o.st||.3, dist=wOffLeft(X), all=body.concat(legs);
  tl.to(all,{x:dist,duration:n*st,ease:'power1.in'},at);
  for(let i=0;i<n;i++){ const t=at+i*st; tl.call(()=>A(o.snd||'step'),null,t+st*.45).to(all,{y:-X.H*(o.bob||.025),duration:st/2,ease:'sine.out'},t).to(all,{y:0,duration:st/2,ease:'sine.in'},t+st/2);
    legs.forEach((lg,k)=>tl.to(lg,{rotation:((i+k)%2?1:-1)*(o.sw||16),duration:st,ease:'sine.inOut'},t)); if(o.tilt) tl.to(body,{rotation:i%2?o.tilt:-o.tilt,duration:st,ease:'sine.inOut'},t); }
  return at+n*st; }
// eat only one layer (flesh / chocolate) with bites from a start point; other layers (peel, wrapper) stay
function wEatLayer(X,tl,A,at,P,bites,snd,cols){ const t=wbites(X,tl,at,P,bites,snd,A,cols,.5); tl.to(P,{opacity:0,duration:.2},t-.1).call(()=>A('de-yum'),null,t); return t; }
// ice cream licked + melting (shared by the ice cream pictures): cfg.top/mid/low = y of each lick, bot = bottom of the lowest swirl, tg = tongue size, drip = x of drips, dy = y where drips start, tip = y of the cone tip
function wIce(X,tl,A,id,c){ const co=X.part(id,'cone',1), bo=X.part(id,'bot',2), mi=X.part(id,'mid',3), to=X.part(id,'top',4); G.set([bo,mi,to],{transformOrigin:`50% ${c.bot*100}%`});
  const pud=wfx(X,'puddle',c.pc||'#ffe9b8',.5,c.tip,c.pw||1,0), tg=wfx(X,'tongue',null,1.2,.3,c.tg,6); G.set(pud,{transformOrigin:'50% 50%'});
  const lick=(t,y,d,last)=>{ tl.set(tg,{opacity:1,x:0,y:X.H*(y-.3),rotation:-8},t).call(()=>A('de-slurp'),null,t).to(tg,{x:-X.W*.75,rotation:6,duration:.6,ease:'sine.inOut'},t).to(tg,{x:0,opacity:0,duration:.25},t+.62)
    .to(d,last?{scaleY:.8,duration:.4}:{scaleY:.25,scaleX:.85,opacity:0,duration:.5,ease:'power1.in'},t+.15); };
  lick(.1,c.top,to); lick(1.0,c.mid,mi); lick(1.9,c.low,bo,1);
  tl.to(bo,{scaleY:.62,scaleX:1.06,duration:1.1,ease:'sine.inOut'},2.2);
  c.drip.forEach((x,i)=>{ const t=2.3+i*.2, d=wfx(X,'drop',c.dc||'#fff0c8',x,c.dy,(c.ds||.07),5); tl.set(d,{opacity:1,scale:.3},t).to(d,{scale:1,y:X.H*.05,duration:.35,ease:'power1.in'},t).to(d,{y:X.H*(c.tip-c.dy-.02),x:(.5-x)*X.W*.9,duration:.55,ease:'power2.in'},t+.35).to(d,{opacity:0,duration:.1},t+.85); });
  tl.set(pud,{opacity:1,scale:.1},2.8).to(pud,{scale:1,duration:.9,ease:'power1.out'},2.8).call(()=>A('de-yum'),null,3.4); wrise(X,tl,3.3,'heart',['#ff6b8b','#ff9ab0'],.75,.2,3,{s:c.hs||.1,h:.3,gap:.2,dur:.7}); }
// stir (shared by the bowl pictures): a cream swirl turns inside the bowl surface (ellipse cx,cy,rx,ry = picture fractions), the spoon circles in it, the bowl shakes; nothing leaves the bowl
function wStir(X,tl,A,bowl,s,c){ const W=X.W, H=X.H, cx=c.cx*W, cy=c.cy*H, rx=c.rx*W, ry=c.ry*H;
  const sw=wfull(X,`<defs><clipPath id="wqc${c.z||2}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs><g clip-path="url(#wqc${c.z||2})"><g class="wqs" style="transform-box:view-box;transform-origin:${cx}px ${cy}px;transform:scaleY(${ry/rx})">`+
    [0,1,2].map(k=>`<path d="M${cx} ${cy} m${-rx*.15} 0 a${rx*.15} ${rx*.15} 0 1 1 ${rx*.3} 0 a${rx*.35} ${rx*.35} 0 1 1 ${-rx*.7} 0 a${rx*.6} ${rx*.6} 0 1 1 ${rx*1.2} 0" fill="none" stroke="${['#cdbfac','#ffffff','#b9a891'][k]}" stroke-width="${W*.035}" stroke-linecap="round" opacity=".9" transform="rotate(${k*120} ${cx} ${cy})"/>`).join('')+`</g></g>`,c.z||2);
  const g=sw.querySelector('.wqs'), o={a:0}, all=bowl.concat([s,sw]); G.set(sw,{opacity:0}); G.set(s,{transformOrigin:c.so});
  tl.to(sw,{opacity:1,duration:.3},0).call(()=>A('de-stir'),null,0).to(o,{a:Math.PI*6,duration:2.4,ease:'sine.inOut',onUpdate:()=>{ G.set(s,{x:Math.cos(o.a)*W*c.sx,y:Math.sin(o.a)*H*c.sy,rotation:Math.sin(o.a)*6}); g.style.transform=`rotate(${-o.a*57.3}deg) scaleY(${ry/rx})`; }},0);
  tl.to(all,{rotation:3,duration:.1,yoyo:true,repeat:23,ease:'sine.inOut',transformOrigin:'50% 90%'},0).to(bowl.concat([sw]),{x:3,duration:.06,yoyo:true,repeat:39},0);
  tl.to(all,{rotation:0,x:0,duration:.15},2.45).to(sw,{opacity:0,duration:.4},2.5).call(()=>A('de-yum'),null,2.6); wstars(X,tl,2.6,5); }
Object.assign(WMM,{
  // banana: the peel opens (peel sound), only the inside is eaten from the top in bites, the peel stays
  fBanana(el,tl,A,X,id){ const fl=X.part(id,'flaps',1), fs=X.part(id,'flesh',2), pe=X.part(id,'peel',3); wPivot(fl,wPv(id,'flaps'));
    tl.call(()=>A('de-peel'),null,.1).to(fl,{scaleX:1.12,scaleY:.9,y:X.H*.03,duration:.5,ease:'back.out(2)'},.1).to(fs,{y:-X.H*.05,duration:.4,ease:'power2.out'},.2);
    const t=wEatLayer(X,tl,A,.8,fs,[[.6,.02,.17],[.52,.2,.19],[.42,.38,.2],[.34,.56,.22],[.3,.8,.5]],'de-bite-soft',['#fff5c8','#f6e08a']);
    tl.to([fl,pe],{rotation:-6,duration:.15,yoyo:true,repeat:1,transformOrigin:'50% 90%'},t); wstars(X,tl,t+.1,6); },
  // chocolate: the wrapper is torn off (paper sound) and falls away, then the bar is eaten bite by bite (wrapper never eaten)
  fChoco(el,tl,A,X,id){ const ch=X.part(id,'choc',1), wr=X.part(id,'wrap',2); wPivot(wr,[.64,.64]);
    tl.call(()=>A('de-unwrap'),null,.05).to(wr,{x:X.W*.06,y:X.H*.06,rotation:6,duration:.45,ease:'power1.inOut'},.05).to(wr,{x:X.W*.35,y:X.H*.9,rotation:50,opacity:0,duration:.6,ease:'power2.in'},.55);
    const t=wEatLayer(X,tl,A,1.25,ch,[[.06,.06,.2],[.3,.15,.2],[.15,.35,.2],[.45,.38,.22],[.3,.6,.24],[.55,.6,.6]],'de-bite-choc',['#6b3a1e','#8a5230']); wstars(X,tl,t+.1,6); },
  // ice cream: a tongue licks it three times (slurp), the swirls get smaller, the last one melts down onto the cone, drips run down into a puddle
  fIce(el,tl,A,X,id){ wIce(X,tl,A,id,{bot:.74,top:.02,mid:.3,low:.5,tg:.5,drip:[.28,.4,.52,.64,.74],dy:.7,tip:.99}); },
  // salad: the bowl is empty, a knife chops a cucumber (slices drop in), then lettuce fills the bowl and tomatoes + eggs fall in
  fSalad(el,tl,A,X,id){ X.part(id,'base',0); const gr=X.part(id,'greens',2), tm=X.part(id,'tom',3), eg=X.part(id,'egg',4); G.set(gr,{transformOrigin:'50% 60%',scaleY:0,opacity:0}); G.set([tm,eg],{y:-X.H*.8,opacity:0});
    const cu=X.prop('../motion/parts/de-salad/cuke.png',.14,.0,.24,'z-index:6;transform-origin:50% 50%'); G.set(cu,{rotation:42});
    const kn=X.prop('../motion/parts/de-salad/knife.png',.26,-.16,.26,'z-index:8;transform-origin:20% 15%'); G.set(kn,{opacity:0,rotation:-25});
    tl.to(kn,{opacity:1,duration:.15},0);
    for(let i=0;i<3;i++){ const t=.25+i*.55; tl.set(kn,{x:-X.W*(.05+i*.08)},t).to(kn,{y:X.H*.14,rotation:-8,duration:.12,ease:'power2.in'},t).call(()=>A('de-chop2'),null,t+.12).to(kn,{y:0,rotation:-25,duration:.25,ease:'power2.out'},t+.14)
      .to(cu,{clipPath:`inset(0 0 ${(i+1)*25}% 0)`,duration:.05},t+.12);
      const s=wfx(X,'slice',null,.38-i*.07,.08,.1,7); tl.set(s,{opacity:1},t+.12).to(s,{y:X.H*.3,rotation:120,duration:.45,ease:'power2.in'},t+.14).to(s,{opacity:0,duration:.1},t+.62); }
    tl.to([kn,cu],{opacity:0,y:'-='+X.H*.1,duration:.3},1.95).call(()=>A('de-rustle'),null,1.9).to(gr,{scaleY:1,opacity:1,duration:.5,ease:'back.out(1.8)'},1.9);
    tl.to(tm,{opacity:1,duration:.05},2.35).to(tm,{y:0,duration:.45,ease:'bounce.out'},2.35).call(()=>A('plop'),null,2.65).to(eg,{opacity:1,duration:.05},2.75).to(eg,{y:0,duration:.45,ease:'bounce.out'},2.75).call(()=>A('plop'),null,3.05);
    tl.call(()=>A('de-yum'),null,3.4); wstars(X,tl,3.4,5,'#8ad66e'); },
  // quark: the spoon stirs round inside the bowl, the cream turns in a swirl and the bowl shakes; the spoon stays in the bowl
  fQuark(el,tl,A,X,id){ wStir(X,tl,A,[X.part(id,'base',1)],X.part(id,'spoon',3),{cx:.45,cy:.4,rx:.34,ry:.15,sx:.09,sy:.035,so:'66% 35%'}); },
  // boy: waves bye-bye with his hand and laughs
  fBoy(el,tl,A,X,id){ const b=X.part(id,'base',1), h=X.part(id,'hand',2); wPivot(h,[.2,.37]); G.set(b,{transformOrigin:'50% 100%'});
    tl.call(()=>A('flutter'),null,.05); for(let i=0;i<8;i++) tl.to(h,{rotation:i%2?-18:18,duration:.22,ease:'sine.inOut'},.05+i*.22); tl.to(h,{rotation:0,duration:.2},1.85);
    tl.call(()=>A('de-kid-laugh'),null,.6); for(let i=0;i<6;i++) tl.to([b,h],{y:-X.H*.025,scaleY:1.02,duration:.12,yoyo:true,repeat:1,ease:'sine.inOut'},.7+i*.3);
    wrise(X,tl,.75,'ha',['#ff8a00','#ff5a5f','#4cc9f0'],.85,.25,4,{s:.2,h:.3,gap:.35,dur:.9,w:.15}); },
  // lion: crouches, then roars: the mouth opens wide (teeth), the head pushes forward, roar arcs
  fLion(el,tl,A,X,id){ const P=X.layer(null,[.5,.9]), m=wfx(X,'mouth',null,.5,.73,.3,3); G.set(P,{transformOrigin:'50% 90%'}); G.set(m,{scaleY:0,scaleX:.5,transformOrigin:'50% 25%'});
    tl.to([P,m],{scale:.92,y:X.H*.03,duration:.35,ease:'power2.out'},0).call(()=>A('de-roar'),null,.4).set(m,{opacity:1},.4).to(m,{scaleY:1.1,scaleX:1,duration:.18,ease:'back.out(2)'},.4).to(P,{scale:1.15,y:-X.H*.03,duration:.18,ease:'back.out(3)'},.4)
      .to([P,m],{x:4,duration:.05,yoyo:true,repeat:17},.6).to(m,{scaleY:0,scaleX:.5,duration:.25},1.55).set(m,{opacity:0},1.8).to(P,{scale:1,y:0,duration:.5,ease:'elastic.out(1,.5)'},1.55);
    warcs(X,tl,.5,-.05,.62,-1,3,'#fff',.16); warcs(X,tl,.5,1.05,.62,1,3,'#fff',.16); },
  // alarm clock: both hands go round (ticking), then the bells ring and the clock shakes
  fClock(el,tl,A,X,id){ const b=X.part(id,'base',1), bl=X.part(id,'bellL',2), br=X.part(id,'bellR',2), hh=X.part(id,'hh',3), mh=X.part(id,'mh',4), c=[.5,.538];
    wPivot(hh,c); wPivot(mh,c); wPivot(bl,[.3,.3]); wPivot(br,[.7,.3]);
    tl.call(()=>A('de-tick'),null,0).to(mh,{rotation:720,duration:1.8,ease:'power1.inOut'},0).to(hh,{rotation:60,duration:1.8,ease:'power1.inOut'},0).call(()=>A('de-alarm-bell'),null,1.9)
      .to(bl,{rotation:-16,x:-4,duration:.06,yoyo:true,repeat:25},1.9).to(br,{rotation:16,x:4,duration:.06,yoyo:true,repeat:25},1.9).to([b,hh,mh],{x:3,duration:.05,yoyo:true,repeat:31},1.9);
    warcs(X,tl,1.9,.0,.12,-1,3,'#fff',.12); warcs(X,tl,1.9,1,.12,1,3,'#fff',.12); },
  // elephant: trumpets first (real elephant), then walks off the screen, its legs moving, heavy steps
  fElephant(el,tl,A,X,id){ const lA=X.part(id,'legA',1), lB=X.part(id,'legB',1), b=X.part(id,'base',2); wPivot(lA,wPv(id,'legA')); wPivot(lB,wPv(id,'legB')); G.set(b,{transformOrigin:'50% 100%'});
    tl.to(b,{rotation:4,duration:.3,ease:'power2.out'},0).call(()=>A('de-elephant'),null,.15); warcs(X,tl,.25,-.03,.42,-1,3,'#fff',.14); tl.to(b,{rotation:0,duration:.3},1.5);
    wWalkOff(X,tl,A,1.8,[b],[lA,lB],{steps:7,st:.42,snd:'de-heavystep',sw:12,bob:.015,tilt:1.2}); },
  // goose: honks first, then waddles off the screen on its legs
  fGoose(el,tl,A,X,id){ const lL=X.part(id,'legL',1), lR=X.part(id,'legR',1), b=X.part(id,'base',2); wPivot(lL,wPv(id,'legL')); wPivot(lR,wPv(id,'legR')); G.set(b,{transformOrigin:'50% 90%'});
    tl.call(()=>A('de-goose-honk'),null,.1).to(b,{rotation:-6,duration:.12,yoyo:true,repeat:3,transformOrigin:'40% 80%'},.1); warcs(X,tl,.15,.02,.1,-1,2,'#fff',.12);
    tl.call(()=>A('de-goose-honk'),null,.9); warcs(X,tl,.95,.02,.1,-1,1,'#fff',.12);
    wWalkOff(X,tl,A,1.6,[b],[lL,lR],{steps:10,st:.28,sw:22,bob:.02,tilt:5}); },
  // dog: wags and barks first, then trots off the screen on its legs, tail wagging
  fDog(el,tl,A,X,id){ const t2=X.part(id,'tail',1), lA=X.part(id,'legA',1), lB=X.part(id,'legB',1), b=X.part(id,'base',2); wPivot(t2,wPv(id,'tail')); wPivot(lA,wPv(id,'legA')); wPivot(lB,wPv(id,'legB'));
    tl.to(t2,{rotation:-22,duration:.09,yoyo:true,repeat:45,ease:'sine.inOut'},0).call(()=>A('de-bark'),null,.1).to(b,{rotation:-3,duration:.1,yoyo:true,repeat:5,transformOrigin:'20% 90%'},.1); warcs(X,tl,.12,0,.22,-1,3,'#fff',.12);
    wWalkOff(X,tl,A,1.6,[b,t2],[lA,lB],{steps:10,st:.25,sw:20,bob:.02}); },
  // orange: a triangular wedge is cut out, pulled out and squeezed: juice drips
  fOrange(el,tl,A,X,id){ const W=X.W,H=X.H, C=[.5,.585], P1=[.778,.256], Po=[.99,.30], P2=[.967,.481], tri=[C,P1,Po,P2], r=.486*W, px=p=>[p[0]*W,p[1]*H];
    const [cx,cy]=px(C),[x1,y1]=px(P1),[x2,y2]=px(P2);
    const seg=`<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="#ffb648"/>`+[.25,.5,.75].map(k=>{ const a=(55-40*k)*Math.PI/180; return `<path d="M${cx} ${cy}L${cx+Math.cos(a)*r*.95} ${cy-Math.sin(a)*r*.95}" stroke="#fff2c8" stroke-width="${W*.012}" opacity=".8"/>`; }).join('');
    wfull(X,`<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="#e88a1c"/><path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="#ffc35a" opacity=".55"/>`,0);
    X.layer(wmHoles([tri]),null,1); const wg=document.createElement('div'); wg.style.cssText='position:absolute;inset:0;z-index:5;transform-origin:83% 38%'; X.ov.appendChild(wg);
    const sk=X.layer(wmPoly(tri)); wg.appendChild(sk); const fl=wfull(X,seg+`<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="none" stroke="#f08a10" stroke-width="${W*.02}"/>`,2); wg.appendChild(fl); G.set(fl,{opacity:0});
    const kn=X.prop('../motion/parts/de-salad/knife.png',.55,-.15,.3,'z-index:7'); G.set(kn,{opacity:0,rotation:-40});
    tl.to(kn,{opacity:1,duration:.1},0).call(()=>A('de-chop2'),null,.25).to(kn,{x:-W*.12,y:H*.22,rotation:-10,duration:.25,ease:'power2.in'},.05).to(kn,{x:W*.1,y:-H*.1,opacity:0,duration:.3},.4);
    tl.to(wg,{x:W*.12,y:-H*.22,rotation:25,duration:.5,ease:'back.out(1.6)'},.75).to(fl,{opacity:1,duration:.3},1.0).to(wg,{x:W*.0,y:-H*.3,rotation:0,scale:1.25,duration:.4},1.25);
    tl.call(()=>A('de-squeeze'),null,1.75).to(wg,{scaleY:.7,scaleX:1.35,duration:.35,ease:'power2.out'},1.75).to(wg,{scaleY:.55,scaleX:1.5,duration:.3},2.1);
    wburst(X,tl,1.8,'drop',['#ff9f1c','#ffbf3c','#ffd27a'],.83,.1,14,{a0:200,a1:340,sp:.35,s:.06,g:.9,dur:1});
    for(let i=0;i<6;i++){ const d=wfx(X,'drop','#ffb020',.78+(i%3)*.04,.18,.06,6), t=1.9+i*.15; tl.set(d,{opacity:1,scale:.5},t).to(d,{y:H*.7,scale:1,duration:.6,ease:'power2.in'},t).to(d,{opacity:0,duration:.1},t+.55); }
    tl.call(()=>A('de-yum'),null,2.9); wstars(X,tl,2.9,6,'#ffb020'); },
  // nose: a tulip comes up to the nostril (inside the picture), sniff sniff, aaah, then a sneeze
  fNose(el,tl,A,X,id){ const P=X.layer(null,[.5,.8]), fw=X.prop('../motion/parts/de-nose/flower.png',.02,.42,.3,'z-index:4;transform-origin:50% 100%'); G.set(fw,{y:X.H*.4,rotation:25,opacity:0}); G.set(P,{transformOrigin:'50% 80%'});
    tl.to(fw,{y:0,opacity:1,duration:.5,ease:'back.out(1.5)'},0);
    for(let i=0;i<2;i++){ const t=.6+i*.6; tl.call(()=>A('de-sniff'),null,t).to(P,{scaleX:1.1,scaleY:1.04,duration:.2,yoyo:true,repeat:1},t).to(fw,{rotation:35,duration:.2,yoyo:true,repeat:1},t);
      for(let k=0;k<3;k++){ const d=wfx(X,'heart','#ff7ab8',.17,.5,.05,5), tk=t+k*.08; tl.set(d,{opacity:.9,scale:.6},tk).to(d,{x:X.W*.12,y:X.H*.3,scale:.2,opacity:0,duration:.4,ease:'power1.in'},tk); } }
    tl.to(P,{rotation:-6,scaleY:1.06,duration:.35,ease:'power2.out'},1.9).call(()=>A('de-sneeze'),null,2.2).to(P,{rotation:6,scaleY:.92,duration:.08},2.25).to(P,{rotation:0,scaleY:1,duration:.4,ease:'elastic.out(1,.4)'},2.35)
      .to(fw,{rotation:-20,x:-X.W*.05,duration:.1,yoyo:true,repeat:3},2.25); wburst(X,tl,2.27,'drop',['#bfe6ff','#e6f6ff'],.3,.9,10,{a0:180,a1:300,sp:.4,s:.05,g:.2,dur:.7}); },
  // yogurt: the lid pops off, the spoon takes three spoonfuls (the yogurt level goes down each time), yum
  fJoghurt(el,tl,A,X,id){ const b=X.part(id,'base',1), y=X.part(id,'yog',2), ld=X.part(id,'lid',4); G.set(y,{clipPath:'ellipse(47.6% 9.2% at 50% 27.4%)'});
    const sp=X.prop('../motion/parts/de-joghurt/spoon.png',.4,-.45,.42,'z-index:6;transform-origin:20% 20%'), bl=wfx(X,'blob',null,.5,.25,.12,7); G.set(sp,{opacity:0,rotation:-30});
    tl.call(()=>A('pop'),null,.1).to(ld,{y:-X.H*.35,x:-X.W*.2,rotation:-35,opacity:0,duration:.5,ease:'power2.out'},.1).to(sp,{opacity:1,duration:.15},.4);
    for(let i=0;i<3;i++){ const t=.55+i*.9; tl.to(sp,{y:X.H*.55,rotation:-5,duration:.3,ease:'power2.in'},t).call(()=>A('de-clink'),null,t+.3).to(y,{y:X.H*.03*(i+1),scaleX:1-.06*(i+1),duration:.25},t+.3)
      .set(bl,{opacity:1,scale:.8,x:-X.W*.02,y:X.H*.03},t+.32).to(sp,{y:0,rotation:-30,duration:.35,ease:'power2.out'},t+.38).to(bl,{y:-X.H*.42,x:-X.W*.02,duration:.35,ease:'power2.out'},t+.38)
      .call(()=>A('de-yum'),null,t+.7).to(bl,{scale:0,opacity:0,duration:.15},t+.72); }
    tl.to(sp,{opacity:0,y:-X.H*.3,duration:.3},3.3); wstars(X,tl,3.35,5,'#ff8db8'); },
});
WM_PARTS.add('fJoghurt');
Object.assign(WM_SFX,{fBanana:['de-peel','de-bite-soft','de-yum'],fChoco:['de-unwrap','de-bite-choc','de-yum'],fIce:['de-slurp','de-yum'],fSalad:['de-chop2','de-rustle','plop','de-yum'],fQuark:['de-stir','de-yum'],
  fBoy:['flutter','de-kid-laugh'],fLion:['de-roar'],fClock:['de-tick','de-alarm-bell'],fElephant:['de-elephant','de-heavystep'],fGoose:['de-goose-honk','step'],fDog:['de-bark','step'],fOrange:['de-chop2','de-squeeze','de-yum'],
  fNose:['de-sniff','de-sneeze'],fJoghurt:['pop','de-clink','de-yum']});

// ===== Opus own drawings approved by Ahmed 2026-12-09 (cake, chocolate, salad, lion, elephant, quark): motions on their own parts (data/motion/parts/own-*), picture = animated/<id>/still.png =====
const oMk=(id,n)=>WM.pjv[id].marks[n];
// a knife prop that chops down at picture x (fraction) between y0 and y1 (fractions; negative = above the picture)
function oChop(X,tl,A,kn,kw,t,x,y0,y1,snd){ const kx=(x-kw*.42)*X.W;
  tl.set(kn,{x:kx,y:y0*X.H,rotation:-8},t).to(kn,{y:y1*X.H,rotation:0,duration:.1,ease:'power2.in'},t).call(()=>A(snd||'de-chop2'),null,t+.1).to(kn,{y:y0*X.H,rotation:-8,duration:.18,ease:'power2.out'},t+.13); }
// a cut piece (its own part) appears at the cut point and drops straight into its place (no bounce, no growing)
function oDrop(X,tl,A,p,id,n,at,fx,fy,snd){ const pv=wPv(id,n); G.set(p,{opacity:0,x:(fx-pv[0])*X.W,y:(fy-pv[1])*X.H,rotation:(Math.random()-.5)*60});
  tl.set(p,{opacity:1},at).to(p,{x:0,y:0,rotation:0,duration:.26,ease:'power2.in'},at).to(p,{scaleY:.88,duration:.06,yoyo:true,repeat:1,transformOrigin:'50% 100%'},at+.26); if(snd) tl.call(()=>A(snd),null,at+.24); }
Object.assign(WMM,{
  // elephant: lifts its head and trumpets (real elephant), then walks off the screen: 4 legs step in diagonal pairs, tail swings, heavy steps
  oElephant(el,tl,A,X,id){ const fb=X.part(id,'legFB',1), ff=X.part(id,'legFF',1), ta=X.part(id,'tail',1), b=X.part(id,'base',2), lb=X.part(id,'legB',3), lf=X.part(id,'legF',3);
    [fb,ff,ta,lb,lf].forEach((d,k)=>wPivot(d,wPv(id,['legFB','legFF','tail','legB','legF'][k]))); const body=[b,ta];
    tl.to(body.concat([fb,ff,lb,lf]),{rotation:5,duration:.35,ease:'power2.out',transformOrigin:'85% 95%'},0).call(()=>A('de-elephant'),null,.15); warcs(X,tl,.25,-.02,.62,-1,3,'#fff',.14);
    tl.to(ta,{rotation:20,duration:.2,yoyo:true,repeat:5},.2).to(body.concat([fb,ff,lb,lf]),{rotation:0,duration:.35},1.5);
    wWalkOff(X,tl,A,1.85,body,[lf,lb,fb,ff],{steps:7,st:.42,snd:'de-heavystep',sw:10,bob:.015}); },
  // lion: crouches, the mane bristles, the mouth opens wide with teeth and the roar shakes the face
  oLion(el,tl,A,X,id){ const mn=X.part(id,'mane',1), f=X.part(id,'base',2), m=X.part(id,'mouth',3); wPivot(mn,wPv(id,'mane')); wPivot(m,wPv(id,'mouth')); G.set(f,{transformOrigin:'50% 60%'}); G.set(m,{scaleY:0,scaleX:.6,opacity:0});
    const all=[mn,f,m]; tl.to(all,{scale:.92,y:X.H*.03,duration:.35,ease:'power2.out'},0).call(()=>A('de-roar'),null,.4)
      .set(m,{opacity:1},.4).to(m,{scaleY:1,scaleX:1,duration:.2,ease:'back.out(2.2)'},.4).to([f,m],{scale:1.1,y:-X.H*.02,duration:.2,ease:'back.out(3)'},.4).to(mn,{scale:1.16,rotation:6,duration:.2,ease:'back.out(3)'},.4)
      .to(mn,{rotation:-6,duration:.08,yoyo:true,repeat:11,ease:'sine.inOut'},.6).to([f,m],{x:3,duration:.05,yoyo:true,repeat:17},.6)
      .to(m,{scaleY:0,scaleX:.6,duration:.25},1.55).set(m,{opacity:0},1.8).to(all,{scale:1,y:0,rotation:0,duration:.5,ease:'elastic.out(1,.5)'},1.55);
    warcs(X,tl,.5,-.04,.66,-1,3,'#fff',.16); warcs(X,tl,.5,1.04,.66,1,3,'#fff',.16); },
  // quark: the cream swirls round inside the bowl, the spoon stirs in it, the bowl shakes (same as the Fluent one, own drawing)
  oQuark(el,tl,A,X,id){ const mk=WM.pjv[id].marks, b=X.part(id,'base',1), f=X.part(id,'front',4), rx=mk.r[0]-mk.c[0];
    wStir(X,tl,A,[b,f],X.part(id,'spoon',3),{cx:mk.c[0],cy:mk.c[1],rx:rx*.9,ry:rx*.9*X.W/X.H*.32,sx:.09,sy:.025,so:'58% 42%',z:2}); },
  // salad v2: the bowl is empty; the knife chops a lettuce, a cucumber and a tomato above it: every piece falls straight into the bowl the moment it is cut and stays; egg halves last
  oSalad(el,tl,A,X,id){ X.part(id,'base',0); const P=n=>X.part(id,n,n==='front'?30:null), pr=n=>'../motion/parts/own-salad/'+n+'.png';
    const lv=[0,1,2,3,4,5,6,7].map(i=>{ const d=P('leaf'+i); d.style.zIndex=2+i; return d; }), cs=[0,1,2,3,4].map(i=>{ const d=P('cs'+i); d.style.zIndex=12+i; return d; }),
      tm=[0,1,2].map(i=>{ const d=P('tom'+i); d.style.zIndex=18+i; return d; }), eg=[0,1].map(i=>{ const d=P('egg'+i); d.style.zIndex=22+i; return d; }); P('front');
    [...lv,...cs,...tm,...eg].forEach(d=>G.set(d,{opacity:0}));
    const kw=.42, kn=X.prop(pr('knife'),0,0,kw,'z-index:40;transform-origin:85% 50%'), le=X.prop(pr('lettuce'),.36,-.3,.26,'z-index:35'), cu=X.prop(pr('cuke'),.2,-.22,.6,'z-index:35'), to=X.prop(pr('tomato'),.4,-.26,.2,'z-index:35');
    G.set([kn,le,cu,to],{opacity:0}); const ky0=-.42, rim=oMk(id,'rim')[1];
    // lettuce: 3 cuts, leaves land at once
    tl.to([le,kn],{opacity:1,duration:.15},0); const lg=[[4,2,3],[0,5,7],[1,6]];
    lg.forEach((g,i)=>{ const t=.2+i*.38, cx=.38+.28*(i+1)/3.4; oChop(X,tl,A,kn,kw,t,cx,ky0,-.26); tl.to(le,{clipPath:`inset(0 0 0 ${(i+1)/3*100}%)`,duration:.05},t+.1);
      g.forEach((k,j)=>oDrop(X,tl,A,lv[k],id,'leaf'+k,t+.11+j*.05,cx,-.16,j?null:'de-rustle')); });
    // cucumber: 5 slices
    tl.to(cu,{opacity:1,duration:.15},1.3); [0,1,2,3,4].forEach(i=>{ const t=1.42+i*.24, cx=.2+.6*(.12+i*.15); oChop(X,tl,A,kn,kw,t,cx,ky0,-.3); tl.to(cu,{clipPath:`inset(0 0 0 ${(.12+i*.15)*100+3}%)`,duration:.04},t+.1);
      oDrop(X,tl,A,cs[i],id,'cs'+i,t+.11,cx,-.14); });
    tl.to(cu,{opacity:0,duration:.15},2.62);
    // tomato: 3 wedges
    tl.to(to,{opacity:1,duration:.15},2.62); [0,1,2].forEach(i=>{ const t=2.75+i*.28, cx=.42+.16*(i+1)/3; oChop(X,tl,A,kn,kw,t,cx,ky0,-.3); tl.to(to,{clipPath:`inset(0 0 0 ${(i+1)/3*100}%)`,duration:.04},t+.1);
      oDrop(X,tl,A,tm[i],id,'tom'+i,t+.11,cx,-.14,i===2?'plop':null); });
    tl.to([kn,to],{opacity:0,y:'-='+X.H*.1,duration:.25},3.6);
    eg.forEach((e,i)=>oDrop(X,tl,A,e,id,'egg'+i,3.65+i*.18,wPv(id,'egg'+i)[0],-.2,'plop'));
    tl.call(()=>A('de-yum'),null,4.1); wstars(X,tl,4.1,5,'#8ad66e'); void rim; },
  // chocolate: the paper wrapper slides down (paper sound), the bar is eaten from the top down to the wrapper; then the empty wrapper crumples (the wrapper is never eaten)
  oChoco(el,tl,A,X,id){ const ch=X.part(id,'choc',1), wr=X.part(id,'wrap',2), H=X.H, w=oMk(id,'w');
    tl.call(()=>A('de-unwrap'),null,.05).to(wr,{y:H*.06,duration:.5,ease:'power1.inOut'},.05).to(ch,{y:-H*.03,duration:.5},.05);
    const t=wEatLayer(X,tl,A,.7,ch,[[.3,.02,.22],[.72,.06,.22],[.4,.2,.22],[.7,.3,.24],[.3,.38,.24],[.6,w[1]-.04,.26]],'de-bite-choc',['#6b3a1e','#8a5230']);
    tl.call(()=>A('de-crinkle'),null,t+.15).to(wr,{scaleY:.55,scaleX:.85,rotation:-6,y:H*.03,duration:.35,ease:'back.out(2)',transformOrigin:'50% 100%'},t+.15); wstars(X,tl,t+.2,6); },
  // cake: the candles flicker, are blown out (smoke), then the knife cuts a piece from the front: it slides onto the plate and is eaten; the rest of the cake stays
  oCake(el,tl,A,X,id){ X.part(id,'base',0); X.part(id,'inside',1); X.part(id,'cake',2); const wd=X.part(id,'wedge',3), fl=X.part(id,'flames',4), W=X.W,H=X.H; G.set(fl,{transformOrigin:'50% 100%'});
    tl.to(fl,{scaleY:1.15,scaleX:.9,duration:.1,yoyo:true,repeat:3,ease:'sine.inOut'},0).call(()=>A('de-blow'),null,.45);
    for(let k=0;k<3;k++){ const d=wfx(X,'arc','#fff',.02+k*.05,.12,.1+k*.04); tl.to(d,{opacity:1,duration:.06},.45+k*.07).to(d,{x:W*.2,opacity:0,duration:.35},.52+k*.07); }
    tl.to(fl,{skewX:-18,duration:.15},.55).to(fl,{scaleY:0,opacity:0,duration:.2},.7);
    ['c1','c2','c3'].forEach((n,i)=>{ const c=oMk(id,n); wrise(X,tl,.8+i*.06,'puff',['#d8d8d8','#eeeeee'],c[0],c[1],2,{s:.06,h:.25,gap:.15,dur:.8,z:5}); });
    tl.call(()=>A('de-partyhorn'),null,1.0);
    const wt=oMk(id,'wt'), wb=oMk(id,'wb'), kw=.32, kn=X.prop('../motion/parts/own-salad/knife.png',0,0,kw,'z-index:7;transform-origin:85% 50%'); G.set(kn,{opacity:0});
    tl.to(kn,{opacity:1,duration:.1},1.35); [-.12,.12].forEach((dx,i)=>{ const t=1.45+i*.32; oChop(X,tl,A,kn,kw,t,wt[0]+dx*.9,wt[1]-.45,wt[1]-.12); });
    tl.to(kn,{opacity:0,duration:.15},2.05).to(wd,{y:H*.1,scale:1.06,duration:.35,ease:'power2.out',transformOrigin:'50% 100%'},2.1).call(()=>A('plop'),null,2.4);
    const m=oMk(id,'wm'); const t=wEatLayer(X,tl,A,2.55,wd,[[wt[0],wt[1],.12],[wt[0]-.05,m[1]+.02,.12],[wt[0]+.05,m[1]+.06,.12],[wb[0],wb[1]+.04,.16]],'de-bite-soft',['#ffd9a6','#ff8db8']); wstars(X,tl,t+.1,6,'#ff8db8'); },
});
['oElephant','oLion','oQuark','oSalad','oChoco','oCake'].forEach(t=>WM_PARTS.add(t));
Object.assign(WM_SFX,{oElephant:['de-elephant','de-heavystep'],oLion:['de-roar'],oQuark:['de-stir','de-yum'],oSalad:['de-chop2','de-rustle','plop','de-yum'],oChoco:['de-unwrap','de-bite-choc','de-crinkle','de-yum'],oCake:['de-blow','de-partyhorn','de-chop2','plop','de-bite-soft','de-yum']});
;
/* ===== js/quiz.js ===== */
/* QUESTIONS tab — the book's exercises as a game. Content: data/<subject>/<lesson>/questions.json.
   One fixed sheet: task line + book page on top, progress stars, the word, then the picture(s).
   pick  = listen, tap the matching picture (two pictures side by side)
   yesno = one picture + word, tap the tick or the cross
   match = one board like the book: the letter in the middle ("center"), the pictures around it at "pos" [x, y] (% of the board);
           tap a picture that starts with it: a line joins it to the letter; a wrong one shakes. One progress star per right picture.
   circle = a board like match but without the letter in the middle: all pictures are on the screen, tap the ones that fit the task;
            a right one gets a ring + celebration, a wrong one an alarm. One progress star per right picture.
   letter = one picture + the word with its first letter missing (_eacher), tap the beginning letter: "letters": ["t","i"], "answer": index
   link   = book "Match the picture with the correct word": all the words in one row (a column on tall phones when there are many) and all the pictures in the other row;
            the child drags a line from a word to its picture (or taps one, then the other). "layout":"cols" = words left, pictures right. One star per pair. item "full": audio (or a list played in order, built from the words' own recordings) of the joined phrase (e.g. أَنَا أَشْعُرُ), said when that pair is joined; rule: say the whole phrase, not only the first word.
   choice = book "circle the correct word": the picture, beside it the text (optional "ask" line, "lead", and "options":[a,b] with "answer": index); tap the right word, it gets a ring.
   Options on a set: "mark":"ring" (pick: the right picture gets a ring, not a tick), "silent":true (circle: do not say the word when it is circled).
   type   = one picture + the word with a letter missing ("missing": its index), the child types it on the keyboard: "answer": "t"
   The choices (tick/cross, letters, words, numbers) are ALWAYS under the question and its picture, in portrait and landscape (css/qlayout.css, Marwa 2026-11-04).
   A right answer: stamp + celebrate (no spoken praise), then on to the next question by itself. A wrong one: a shake, try again.
   Two books: each set says "book": "book" (the student's book, default) or "workbook"; two buttons on top switch between them. */
const qz={sets:null,all:[],list:[],src:'book',i:0,run:0,busy:false,file:null,show:0};
/* THE QUESTION MODELS (docs/RULES.md §6, Marwa 2026-10-20): ONE model per question type, the same in every subject.
   QM[type] = { sheet: 'word' (the word line + the play area) | 'board' (one board for the whole set) | 'box' (one part in the play area),
                draw(...)   how it is shown and solved,  help(q,w)  what the Help bulb lights (nothing = no bulb),
                bulb:0 = the model has its own help,  own:1 = reads itself (no speaker added, no auto-read),
                (choices are ALWAYS under the question, css/qlayout.css; no "side" any more),  fit:0 = no picture stacking }
   Every type registers here (quiz.js, quiz-letters.js, quiz-al.js, quiz-math.js) and qGo draws it through this one path.
   A design change is made in the model, so every question of that type changes together. */
const QM={};
const Q_SRC={book:['Book',ICON.book],workbook:['PTS','<svg viewBox="0 0 24 24"><path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18z"/><path d="M14.5 6.5l3 3"/><path d="M5 19h14"/></svg>']};
const R_Q=p=>{ if(Array.isArray(p)) return p.map(R_Q); const f=qz.file||'', d=f.slice(0,f.lastIndexOf('/')+1); return p&&!/^(https?:|\/|data:)/.test(p)&&!(d&&p.startsWith(d))?d+p:p; };   // a path the loader already made absolute (data/<subject>/<lesson>/...) is not prefixed a second time (story audio 404, 2026-12-04)
const qSrcOf=s=>s.book||'book';
const tabSrc=()=>({workbook:'workbook',booklet:'booklet'}[tab]||'book');   // the book a Questions-style tab shows: Q = Book, PTS = Workbook, Booklet
// the books that really have questions in this lesson (a book with none yet shows no button); other books (booklet ...) can be added by a set's "book":"booklet"
const qSrcInfo=k=>Q_SRC[k]||[k[0].toUpperCase()+k.slice(1),ICON.book];
const qSrcList=()=>isAL()?[]:[...new Set(['book',...qz.all.map(q=>qSrcOf(q.set))])].filter(k=>k!=='lesson'&&qz.all.some(q=>qSrcOf(q.set)===k)).sort((a,b)=>(Object.keys(Q_SRC).indexOf(a)+1||9)-(Object.keys(Q_SRC).indexOf(b)+1||9)).map(k=>[k,qSrcInfo(k)]);
const Q_ARR='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
const Q_KEY='<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h1M11.5 10h1M16.5 10h1M8 14h8"/></svg>';
const Q_TICK='<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5L19.5 6.5"/></svg>', Q_CROSS='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/* Ahmed 2026-12-05: in Math multiple choice (mcq) with 3+ NUMBER choices the book data had the right answer in the middle almost always (326 of 410), so the child just tapped the middle.
   The position of the right choice is now planned per set, deterministic (seeded by the lesson file + set number, so a reload never reshuffles) and evenly spread: blocks of every position in a seeded order, never the same twice in a row.
   The other choices keep their book order. Only number choices are moved (words keep the book's order); this changes the position only, never the data. English Math + Arabic Math identically. */
function qAnsPlan(s,file){
  if(s.type!=='mcq'||!/^math/.test(SUBJECT.id)) return null;
  const isNum=x=>/^\s*[\d٠-٩]+([.,٫][\d٠-٩]+)?\s*$/.test(String(x));
  const ok=it=>it.options&&it.options.length>=3&&Number.isInteger(it.answer)&&it.options.every(isNum); if(!s.items.some(ok)) return null;
  let h=2166136261; for(const c of file+'#'+s.ex+'#'+s.page+'#'+(s.task||'')) h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const rnd=()=>{ h=(h+0x6D2B79F5)>>>0; let t=Math.imul(h^h>>>15,1|h); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const out=[]; let last=-1;
  while(out.length<s.items.length){ if(!ok(s.items[out.length])){ out.push(null); continue; } const n=s.items[out.length].options.length, blk=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [blk[i],blk[j]]=[blk[j],blk[i]]; }
    if(blk[0]===last&&n>1) blk.push(blk.shift());
    for(const b of blk){ while(out.length<s.items.length&&!ok(s.items[out.length])) out.push(null); if(out.length<s.items.length){ out.push(Math.min(b,s.items[out.length].options.length-1)); last=b; } } }
  return out;
}
function qAnsPlace(q,to){   // move the right choice to position "to"; the others keep their order (optSay follows)
  const a=q.answer, o=q.options.slice(), sy=q.optSay&&q.optSay.length===o.length?q.optSay.slice():null;
  if(to==null||to===a) return; const mv=arr=>{ const x=arr.splice(a,1)[0]; arr.splice(to,0,x); return arr; };
  q.options=mv(o); if(sy) q.optSay=mv(sy); q.answer=to;
}

/* Builds the question entries (one per item / per answer of a board) of a lesson's loaded sets. Shared by the lesson's own load (qLoad) and by the custom test (js/custom-test.js). */
function qBuildAll(sets,file){
  const out=[], base=file.slice(0,file.lastIndexOf('/')+1), R=p=>p&&!/^(https?:|\/|data:)/.test(p)?base+p:p;
  sets.forEach((s,si)=>{ s.taskSrc=Array.isArray(s.taskAudio)?s.taskAudio.map(R):R(s.taskAudioShort&&qBank(s).words.length?s.taskAudioShort:s.taskAudio);   // taskAudio: one file, or a list played in order (prompt + letter name)
   
    if(s.type==='link') s.items.forEach(it=>{ it.answer=true; it.fullSrc=[].concat(it.full||[]).map(R); });
    if((QM[s.type]||{}).sheet==='board'){ s.centerSrc=R(s.centerAudio); s.items.forEach(it=>{ it.src=Array.isArray(it.audio)?it.audio.map(R):R(it.audio); it.src2=it.audio2?R(it.audio2):it.src; it.psrc=it.paudio?R(it.paudio):''; it.picSrc=R(it.pic); it.wpicSrc=it.wpic?R(it.wpic):''; if(it.dots&&typeof mDots==='function') it.picSrc=mDots(it.dots); });
      if(s.type==='link'&&typeof mathNumSrc==='function') s.items.forEach(it=>{ const f=/^\d+$/.test(String(it.word))?mathNumSrc(it.word):''; if(f){ it.src=f; it.src2=f; } });   // Math: a number rectangle says the number from the one number library (js/quiz-math.js)
      if(s.type==='circle'&&s.shuffle&&!s._sh){ s._sh=1; const ps=s.items.map(it=>it.pos); for(let t=0;t<20;t++){ ps.sort(()=>Math.random()-.5); if(ps.some((p,k)=>p!==s.items[k].pos)) break; } s.items.forEach((it,k)=>it.pos=ps[k]); }   // "shuffle": the options swap their places (the book order is not kept)
      if(s.type==='circle'&&s.center&&!s.centerAt&&s.items.length>=7&&s.items.every(it=>!it.pos)){ const T=s.items.length+1, rows=Math.ceil(T/3), mr=Math.floor(rows/2), mid=mr*3+1; let cell=0; s.items.forEach(it=>{ if(cell===mid) cell++; it.pos=[(cell%3+.5)*100/3,(Math.floor(cell/3)+.5)*100/rows]; cell++; }); s._cAt=[50,(mr+.5)*100/rows]; }   // a letter in the middle of 7+ pictures with no "pos": the letter takes the middle cell of the grid, the pictures the other cells (never on the letter)
      if(s.type==='circle') s.items.forEach((it,k)=>{ if(!it.pos){ const n=s.items.length, cols=3, rows=Math.ceil(n/cols), r=Math.floor(k/cols), c=k%cols, inRow=Math.min(cols,n-r*cols);
        it.pos=[(c+.5+(cols-inRow)/2)*100/cols,(r+.5)*100/rows]; } });   // no "pos": spread them in rows of 3
      s.items.filter(it=>it.answer).forEach((it,k)=>out.push({set:s,si,k,word:s.center||''})); return; }
    if(s.type==='colour'&&s.table){ out.push({set:s,si,k:0,table:1,items:s.items}); return; }   // "table": ONE question, the whole table to colour
    if(s.type==='sound'){ out.push({set:s,si,k:0,items:s.items}); return; }
    if(s.type==='dstory'){ out.push({set:s,si,k:0,items:s.items.map(it=>({...it,beats:(it.beats||[]).map(b=>({...b,a:b.a}))}))}); return; }   // German dialog story: ALL scenes on ONE page (js/dstory.js)   // "sound": all the pictures of the exercise on ONE page
    if((QM[s.type]||{}).onePage&&s.scene){ out.push({set:s,si,k:0,items:s.items.map(it=>({...it})),askTask:1,word:' '}); return; }   // a model with onePage:1 (shade): ALL the things of the exercise (the book's side-by-side boxes, or one scene + table rows) on ONE page (Ahmed 2026-11-22)
    if(s.type==='qa'&&s.together){ out.push({set:s,si,k:0,together:1,items:s.items.map(it=>({...it,audio:R(it.audio),ansAudio:it.ansAudio,pic:R(it.pic)}))}); return; }   // "together": all the question+answer pairs on one page
    const posPlan=qAnsPlan(s,file);   // Ahmed 2026-12-05: the right answer must not always sit in the middle (see qAnsPlan)
    s.items.forEach((it,k)=>{
    const q={...it,set:s,si,k,audio:R(it.audio)}; if(posPlan) qAnsPlace(q,posPlan[k]); if(it.pics) q.pics=it.pics.map(R); if(it.picsTall) q.picsTall=it.picsTall.map(R); if(it.pic) q.pic=R(it.pic); out.push(q); }); });
  preloadImgs(sets.flatMap(s=>[s.centerPic&&R(s.centerPic),...(s.items||[]).flatMap(it=>[...(it.pics||[]).map(R),it.pic&&R(it.pic)])]));
  return out;
}
async function qLoad(){
  if(qz.virtual){ if(LESSON&&LESSON.virtual&&qz.sets) return true; qz.virtual=false; qz.file=null; qz.sets=null; }   // the custom test (js/custom-test.js) keeps its own list of questions
  const m=SUBJECT&&SUBJECT.lessons.find(l=>l.id===LESSON.id); if(!m) return false;
  const file=m.file.replace(/lesson\.json$/,'questions.json'), key=m.part!=null?file+'#'+m.part:file;   // two lessons of one folder (partSets) keep their own list
  if(qz.file===key&&qz.sets) return true;
  if(/^math/.test(SUBJECT.id)&&typeof mathNumsLoad==='function') await mathNumsLoad();
  try{ const d=await get(file); qz.sets=partSets(m,currSets(d.sets)).filter(s=>!s.testOnly); qz.file=key;   /* testOnly sets (Ahmed 2026-12-22: grammar + math forms that only the custom test uses) never show in a lesson's own Questions tab */ }catch(e){ qz.sets=null; qz.file=null; return false; }
  qz.all=qBuildAll(qz.sets,file);
  qPick(qz.src); return true;
}
async function showQuiz(start){
  stage.innerHTML=''; setRail([]); $('#lesson').classList.add('qtab');
  const me=++qz.show; busy(true); const ok=await qLoad(); busy(false);
  if(!inQ()||me!==qz.show) return;   // another tab, or a newer call (e.g. a book page jump) took over
  stage.innerHTML='';
  if(!ok||!qz.all.length){ $('#lesson').classList.remove('qtab'); showGarage(); return; }
  qPick(isAL()?alSrc():tab==='read'?'lesson':tabSrc());   // a math lesson with readQuiz: its Lesson tab = Warm Up + Try questions (sets with book:'lesson')
  if(!qz.list.length){ $('#lesson').classList.remove('qtab'); showGarage(); return; }
  const wrap=el('div','quiz');
  wrap.innerHTML=`<div class="qhead"><span class="qex"></span><span class="qtask"></span><button class="qsay qtsay" aria-label="Hear the question">${typeof SAY_LN==="string"?SAY_LN:ICON.sound}</button>${LESSON.tool?`<button class="qtool tgear" aria-label="${toolName(LESSON.tool)}">${toolLabel(LESSON.tool)}</button>`:''}</div>
    <div class="qdots"></div>
    <div class="qword" dir="ltr"><b></b><button class="qsay" aria-label="Listen again">${typeof SAY_LN==="string"?SAY_LN:ICON.sound}</button></div>
    <div class="qplay"></div><div class="qans"></div>`;
  stage.append(wrap);
  { const hb=helpBtn('qhelpb',isAr()?'ساعدني':tr('Help')); hb.hidden=true; $('#lmeta .lm-r').replaceChildren(hb); hb.onclick=()=>qHelp(); }   // the Help bulb stands at the right of the row above the tabs
  $('.qword .qsay',wrap).addEventListener('click',()=>qSay());
  $('.qtsay',wrap).addEventListener('click',()=>qTask()); $('.qtask',wrap).addEventListener('click',()=>qTask());   // the header is read once by itself; no speaker icon (CSS hides .qtsay), a tap on the line reads it again
  $('.qword',wrap).addEventListener('click',e=>{ if(wrap.dataset.type==='type'&&!e.target.closest('.qsay')) qFocus(); });
  qStart(start!=null?start:0);
}
// the questions of one book (Book or Workbook)
function qPick(src){ if(qz.virtual){ qz.src='ct'; qz.list=qz.all; return; } qz.src=src; qz.list=qz.all.filter(q=>qSrcOf(q.set)===src); }   // custom test: the list is the picked questions of any books/lessons
function qStart(i){ const w=$('.quiz'); if(!w) return;
  $('.qdots',w).innerHTML=qz.list.map((q,k)=>`${k&&qGrp(q.set)!==qGrp(qz.list[k-1].set)?'<span class="qsep"></span>':''}<i data-i="${k}">${STAR(false)}</i>`).join('');
  $('.qdots',w).style.setProperty('--n',qz.list.length+$$('.qsep',w).length*2);
  $('.qdots',w).onclick=e=>{ const d=e.target.closest('i[data-i]'); if(!d) return; hideHint(); qz.busy=false; qGo(+d.dataset.i,true); };   // each star opens its own question
  qLayout(); qGo(Math.min(i,qz.list.length-1)); }
// the arrows: to the start of the next / previous exercise of this book (not the items inside one)
// the star of the question we are on is 'cur'; the stars of its whole part (same exercise) are 'grp'
function qCur(i){ const g=qz.list[i]&&qGrp(qz.list[i].set); $$('.qdots i').forEach((x,k)=>{ x.classList.toggle('cur',k===i); x.classList.toggle('grp',qGrp(qz.list[k].set)===g); }); }
// wait until no sound is playing any more (a sentence read after an answer is never cut by the move to the next question); never longer than `cap` ms (Ahmed 2026-11-10)
async function qIdle(run,cap){ const t0=Date.now(); let idle=0; cap=cap||12000;
  while(Date.now()-t0<cap){ if(run!==qz.run) return; const on=(typeof vs!=='undefined'&&vs.src)||(window.speechSynthesis&&speechSynthesis.speaking); idle=on?0:idle+60; if(idle>=240) return; await new Promise(r=>setTimeout(r,60)); } }
const qGrp=s=>s.grp?s.page+'|'+s.grp:s.ex!=null?s.page+'|'+s.ex:s;   // sets with the same book exercise (e.g. one circle set per colour) are ONE exercise for the arrows
function qSetStart(d){ const s=qz.list[qz.i]&&qz.list[qz.i].set; if(!s) return -1; const g=qGrp(s); let i=qz.i;
  if(d>0){ while(i<qz.list.length&&qGrp(qz.list[i].set)===g) i++; return i<qz.list.length?i:-1; }
  while(i>0&&qGrp(qz.list[i-1].set)===g) i--; if(i===0) return -1; const p=qGrp(qz.list[i-1].set); i--; while(i>0&&qGrp(qz.list[i-1].set)===p) i--; return i; }
function qSet(d){ const i=qSetStart(d); if(i<0) return; hideHint(); blip(600); qGo(i,true); }
// which question a book page starts at (used by the page jump); picks Book or Workbook from the page
function qFirstOnPage(p,src){ const f=qz.all.find(q=>q.set.page===p&&(!src||qSrcOf(q.set)===src)); qPick(f?qSrcOf(f.set):src||'book');
  const i=qz.list.findIndex(q=>q.set.page===p); return i<0?0:i; }
function qGo(i,manual){   // manual = the child's own move (swipe, dot, star, arrows): it ends the automatic run of teaching pages
  qz.manual=!!manual; stopVoice(); $$('#lmeta .qxhelp').forEach(x=>x.remove()); hideHint(); setTimeout(qHelpShow,60); const run=++qz.run; qz.i=i; qz.busy=false;
  const q=qz.list[i], s=q.set, w=$('.quiz'); if(!w) return;
  if(q._file) qz.file=q._file;   // custom test: each question keeps the folder of its own lesson (paths, German voice)
  q.solved=false;   // every visit draws the question unsolved, so its speaker reads the question again (never the answer)
  w.dataset.type=(QM[s.type]&&QM[s.type].frame)||s.type;   // frame:'choice' = the type rides the choice frame (tap / draw / paint, German): same zones, label, picture box, side lanes
  { const old=$('.qmodel',w); if(old) old.remove(); }   // the paper's heading (Classroom / Homework / Weekly C) is no longer shown on any question
  $('.qex',w).textContent=qz.virtual?num(qz.list.slice(0,i+1).filter((x,k)=>!k||qGrp(x.set)!==qGrp(qz.list[k-1].set)).length):s.ex?num(s.ex):'?'; /* custom test: the exercise number is its place in the test, not the book's number */ $('.qex',w).hidden=!!s.kind; { const hd0=$('.qhead',w); let kd=$('.qkind',hd0); if(!kd){ kd=el('span','qkind'); hd0.append(kd); } kd.hidden=!s.kind; kd.dataset.kind=s.kind||''; kd.textContent=s.kind?(isAr()?({try:'وقت المحاولة',learn:'نشير ونتعلم'}[s.kind]||'استعدوا يا أصدقائي'):({try:'Try',learn:'Point'}[s.kind]||'Warm Up')):''; } /* Warm Up / Try label: far side of the header row; the header stays the book's exact text */ { const bk=qBank(s); $('.qtask',w).textContent=bk.task; $$('.qbank',w).forEach(x=>x.remove()); const hd=$('.qhead',w); hd.classList.toggle('hasbank',!!bk.words.length);
    if(bk.words.length){ const bx=el('div','qbank'); bx.append(el('span','qbw','( '+bk.words.join(' - ')+' )')); hd.append(bx); } } qFitTask(); $$('.deal-h',w).forEach(x=>x.parentNode.removeChild(x)); if(alIsDe()) deArLine($('.qhead',w),qBank(s).task,{mode:'in',cls:'deal-h'});   // the question head's Arabic translation (toggle ع, Ahmed 2026-12-10)
  // RULE (Marwa 2026-11-05): every question header shows its number, or '?' when the book has none
  footPage(qz.virtual?null:s.page); lnavPaint();
  qCur(i);
  if($('#lesson').classList.contains('qrail')){ $('#lesson').classList.remove('qrail'); window.mxQrail=null; setRail([]); }   // the side Listen / Stop button belongs to the 'together' page only
  const a0=$('.qans',w); if(a0.parentElement!==w) w.append(a0);   // back in its own place before the pictures are cleared (qLayout moves it beside the picture)
  const qi=$('#qin'); if(qi&&s.type!=='type'){ qi.blur(); qi.remove(); }
  const qxi=$('#qxin'); if(qxi&&s.type!=='write'){ qxi.blur(); qxi.remove(); }
  const m=QM[s.type]; if(!m) return;
  $$('.qask',w).forEach(e=>e.parentNode&&e.parentNode.removeChild(e));   // a question line left over from the previous question must not hide this question's speaker (css :has(.qask))
  if(m.sheet!=='box'){ const qw=$('.qword',w); if(qw){ qw.hidden=false; qw.style.display=''; } const ts=$('.qtsay',w); if(ts) ts.hidden=false; }   // a box question (colour / face / story...) hides the word line; the next word question shows it again
  if(m.sheet==='board') return qBoard(w,q,i,run);
  w._board=null;
  if(m.sheet==='box') return qxGo(w,q,i,run);
  // the word line: the word (letter / type: with its gaps), the play area, the answers
  { const b=$('.qword b',w); b.className=''; b.removeAttribute('dir'); if(m.word) b.innerHTML=m.word(q); else { b.textContent=''; qToks(b,q.word); if(/\s/.test(String(q.word||'').trim())){ b.classList.add('qsent'); if(isAr()) b.dir='rtl'; } } }   // a sentence wraps, big and centred (css/qlayout.css)   // a plain word / sentence: every word tappable (shared qToks)
  const play=$('.qplay',w), ans=$('.qans',w); play.innerHTML=''; ans.innerHTML='';
  m.draw(play,ans,q,s);
  qLayout(); carFrac(i/qz.list.length);
  deArClear(w); if(alIsDe()&&m.sheet==='word'){ if(qChoiceLike(q.set.type)){ if(q.ask) deArLine($('.qword',w),q.ask,{mode:'in',cls:'deal-q'}); else if(q.lead) deArLine($('.qword',w),String(q.lead).trim()+' ___'+String(q.tail||'').trim(),{mode:'in',cls:'deal-q'}); }   /* blank sentence: NEUTRAL line with a blank, never the answer (Ahmed 2026-12-10) */ else if(/\s/.test(String(q.word||'').trim())||/[.?!]$/.test(String(q.word||''))) deArLine($('.qword',w),q.word,{mode:'in',cls:'deal-q'}); }   /* choice: the answer sentence and its translation are NEVER shown (Ahmed 2026-12-10); only the question line `ask` is translated */   // German sentence on a word-sheet question
  // the first question of each exercise: the instruction is read first, then the word
  setTimeout(async()=>{ if(run!==qz.run||!inQ()) return; const nw=qNewEx(); if(nw) await qTask(); if(run===qz.run&&inQ()){ if(s.type==='type') qFocus(); if(qAuto(q)&&!(nw&&qHdrOnly(q))) qSay(); } },350);   // Ahmed 2026-11-16: every Listen speaker plays by itself when its question appears (the header first on a new exercise); the speaker replays
}
// letter / type: the word with its gaps ("missing" = one letter, "gaps" = several, typed left to right), filled in when the child finds them
const qGapWord=q=>{ const lw=q.letters&&q.letters[q.answer]!=null?String(q.letters[q.answer]):'', gps=q.gaps||(q.missing==null&&[...lw].length>1&&String(q.word).startsWith(lw)?[...lw].map((_,i)=>i):[q.missing||0]), w=wsWord(q.word,{hide:gps,ltr:!isAr()}); $$('.lt.hid',w).forEach(x=>x.classList.add('qgap')); wsCur(w);   // THE word component (js/wordslots.js); the gaps are its hidden letters
  return (q.scr?`<span class="qscr">${q.scr.split('').join(' ')}</span>`:'')+w.outerHTML; };
const qOnePic=q=>el('div','qpic one',`<img src="${q.pic}" alt="${q.word||''}"><span class="qmark"></span>`);
const qHalf=a=>{ const o=a.map((x,k)=>k); if(Math.random()<.5) o.reverse(); return o; };   // the right one is not always on the same side
/* ---------- SHARED tappable words (every subject, every question model): a tap on one word reads that word alone (Marwa 2026-11-04).
   English: data/en-shared/q/<slug>.mp3 (falls back to the word pack / device voice). Arabic: NO machine voice, so an Arabic word is a span
   (it can carry the vocab pen) but says nothing unless the model gives it its own recording (onTap). qToks = alToks. ---------- */
const alSlug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,'');
const alClean=w=>String(w).replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g,'');
const alIsDe=()=>/(^|\/)german\//.test(qz.file||'');   // German lesson: every word clip is the man voice Conrad, German text (Ahmed 2026-12-07)
/* German Arabic translation (Ahmed 2026-12-08): ONE «ع» toggle beside the report flag (state kept in localStorage es.dear). ON = the Arabic is written UNDER each German sentence (no frame, same colour/style),
   each line with its own speaker (German sentence speaker = Conrad, Arabic line speaker = Shakir). OFF = hidden. Not used by the vocabulary tab (its small meaning stays). Data = data/de-shared/ar.json (German text -> {ar,a}), made by tools/lessons/de_ar.py. */
let DE_AR=null; const deArLoad=()=>DE_AR||(DE_AR=fetch('data/de-shared/ar.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
const deArKey=t=>String(t).replace(/\[\[|\]\]/g,'').replace(/^[AB]:\s*/,'').replace(/\s+/g,' ').trim();
const deArOn=()=>{ try{ return localStorage.getItem('es.dear')==='1'; }catch(e){ return false; } };
function deArPaint(){ document.body.classList.toggle('dear-on',deArOn()); $$('.deain-top').forEach(b=>b.classList.toggle('on',deArOn())); document.dispatchEvent(new Event('dear')); }
function deArTopInit(){ const sg=$('#lesson .sign'); if(!sg) return; let b=$('.deain-top',sg); const de=typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.id==='german';
  if(!b){ b=el('button','deain-top','ع'); b.type='button'; b.setAttribute('aria-label','Arabic translation'); b.onclick=()=>{ try{ localStorage.setItem('es.dear',deArOn()?'0':'1'); }catch(e){} deArPaint(); }; const f=$('.rpbtn',sg); if(f) sg.insertBefore(b,f); else sg.append(b); }
  b.hidden=!de; b.classList.toggle('on',deArOn()); document.body.classList.toggle('dear-on',de&&deArOn()); }
{ const m=$('#lessonMeta'); if(m) new MutationObserver(()=>setTimeout(deArTopInit,0)).observe(m,{childList:true,characterData:true,subtree:true}); setTimeout(deArTopInit,800); }
function deArClear(root){ $$('.deal:not(.deal-h)',root||document).forEach(x=>x.parentNode&&x.parentNode.removeChild(x)); }
// an Arabic line (kept hidden by css until the toggle is on) with its own speaker; mode 'after' = a block after `host`, 'in' = appended inside `host`
async function deArLine(host,texts,o){ o=o||{}; if(!alIsDe()) return null; const m=await deArLoad(), src=[].concat(texts).filter(x=>m[deArKey(x)]), list=src.map(x=>m[deArKey(x)]); if(!list.length||!host.isConnected) return null;
  const lab=o.lab?src.map(x=>({A:'أ:',B:'ب:'})[(String(x).match(/^([AB]):/)||[])[1]]||''):[];
  const d=el('div','deal'+(o.cls?' '+o.cls:'')); d.dir='rtl'; const p=el('p','deal-t'); p.textContent=list.map((x,k)=>(lab[k]?lab[k]+' ':'')+x.ar).join(' '); const s=el('button','qsay deal-s'); s.type='button'; s.setAttribute('aria-label','Arabic'); s.innerHTML=typeof SAY_LN==='string'?SAY_LN:ICON.sound; d.append(p,s);
  let tk=0; s.addEventListener('click',async e=>{ e.stopPropagation(); if(o.before) o.before(); const t=++tk; vStop(); s.classList.add('on'); for(const x of list){ if(t!==tk) break; await playFile('data/'+x.a).catch(()=>{}); } s.classList.remove('on'); });
  if(o.cls==='deal-h'){ d.dir='ltr'; p.dir='rtl'; }
  if(o.mode==='in') host.append(d); else host.after(d); return d; }
const alDeSlug=t=>String(t).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const alWordSrc=w=>alIsDe()?`data/de-shared/q/${alDeSlug(String(w).replace(/^[^A-Za-zÄÖÜäöüß0-9']+|[^A-Za-zÄÖÜäöüß0-9']+$/g,''))}.mp3`:`data/en-shared/q/${alSlug(alClean(w))}.mp3`;
// text -> tappable words (a tap reads that word alone: the child is learning to read)
function alToks(host,text,onTap){
  String(text).split(/\s+/).filter(Boolean).forEach((w,k)=>{ const sp=el('span','alw',w); if(/[\u0600-\u06FF]/.test(w)&&!onTap){ host.append(k?' ':'',sp); return; } sp.addEventListener('click',e=>{ e.stopPropagation(); if(qz.busy&&!onTap) return; hideHint(); vStop(); sp.classList.add('lit'); qSound(alWordSrc(w),alClean(w)).then(()=>sp.classList.remove('lit')); if(onTap) onTap(w); });
    host.append(k?' ':'',sp); });
}
const qToks=alToks;
QM.pick={sheet:'word', draw(play,ans,q){ { const tk=normDigits(String(q.set.task||'')).replace(/\s+/g,''), wd=normDigits(String(q.word||'')).replace(/\s+/g,''); const qw=$('.qword'); if(wd&&tk.includes(wd)){ q.askTask=true; if(qw) qw.style.display='none'; } else q.askTask=false; }   // the header already holds the equation ("Which picture shows 6 - 4?"): no second big equation + speaker, the speaker reads the header once (Ahmed 2026-11-20)
  qHalf(q.pics).forEach(k=>{ const b=el('button','qpic',`<img src="${q.pics[k]}" alt=""><span class="qmark"></span>`); b.setAttribute('aria-label','Picture '+(k+1)); b.dataset.k=k;
    b.addEventListener('click',()=>qAnswer(b,k===q.answer)); play.append(b); }); },
  help:(q,w)=>$$('.qpic',w).filter(b=>+b.dataset.k===q.answer)};
/* THE choice button (Marwa 2026-11-04, every subject): one look, one size (--q-choice, css/qlayout.css), always UNDER the question (.qans / a choices row).
   A letter or a number = a round button; a word = a pill of the same height (words:true = the row has words, so even "up" is a pill). Models make their choices ONLY with qChBtn. */
const qWords=a=>a.some(o=>[...String(o)].length>2);
const qChBtn=(t,words)=>{ const s=String(t), n=[...s].length, b=el('button','rb qbtn qlet qch'+(n>2||words?' wd':n>1?' two':''),'<span></span>'); $('span',b).textContent=s; b.setAttribute('aria-label',s); return b; };
// the answer is marked the way the book asks: "circle" -> a ring round it; "match" / "join" / "صل" -> a line (Marwa 2026-11-04)
const qCircleTask=s=>/\bcircle\b|دائر|حوّ?ط/i.test((s&&s.task)||'');
QM.letter={sheet:'word', word:qGapWord, draw(play,ans,q){ play.append(qOnePic(q));
    qHalf(q.letters).forEach(k=>{ const b=qChBtn(q.letters[k]); b.setAttribute('aria-label','Letter '+q.letters[k]); b.dataset.k=k;
      b.addEventListener('click',()=>qAnswer(b,k===q.answer)); ans.append(b); }); },
  help:(q,w)=>$$('.qans .qlet',w).filter(b=>+b.dataset.k===q.answer)};
/* choice ("Look, read, and circle"): the sentence big on top with a blank where the answer goes, the picture, the word choices under it (THE choice buttons) */
QM.choice={sheet:'word', fit:0, word:()=>'', draw(play,ans,q){ const b=$('.qword b'); b.classList.add('qsent'); b.textContent=''; b.dir=isAr()?'rtl':'ltr';   // an Arabic sentence reads right to left (the word line itself is ltr for letter gaps)
    if(q.ask){ const a=el('span','qask'); qToks(a,q.ask); b.append(a); }
    const sen=el('span','qsen'), sp=q.forms?'':' '; if(q.lead&&!/^الْحَرْفُ(\s|$)/.test(q.lead)){ qToks(sen,q.lead); sen.append(sp); }   /* "the first letter in <word>": never written or read, only the header above (Ahmed 2026-12-04) */ sen.append(el('span','qblank','')); if(q.tail){ sen.append(sp); const t=el('span'); qToks(t,q.tail); sen.append(t); } b.append(sen);   // forms = a letter choice inside a word: letters touch (the script joins them), each choice shown in its position form (ـز, ز) as in the book
    if(q.pic) play.append(el('div','qpic one',`<img src="${q.pic}" alt="">`));   // a choice without a picture (Arabic appendix pronoun sentences, no picture in the book)
    q.options.forEach((o,k)=>{ const c=qChBtn(q.forms?q.forms[k]:o,q.forms?0:qWords(q.options)); c.dataset.k=k; c.addEventListener('click',()=>qChoose(c,k,q)); ans.append(c); }); },
  help:(q,w)=>$$('.qans .qch',w).filter(b=>+b.dataset.k===q.answer)};
QM.type={sheet:'word', word:qGapWord, draw(play,ans,q){ play.append(qOnePic(q));
    qFocus(); },   // the keyboard stays open from one word to the next; it first opens when the instruction has been read (or when the child taps the letter)
  help:(q,w)=>[$('.qword .qgap:not(.got)',w)].filter(Boolean),
  peek(q,w){ const g=$('.qword .qgap:not(.got)',w); if(!g) return; const gi=g.dataset.i!=null&&q.gaps?+g.dataset.i:null, ch=gi!=null?q.word[gi]:q.answer; if(!ch) return;
    wsPeek(g); qFocus(); }};
QM.yesno={sheet:'word', draw(play,ans,q){ play.append(qOnePic(q)); const faces=q.faces||(q.set&&q.set.faces);   // Fix 22: "faces" is set on the exercise (set), so look there too: happy + sad face instead of tick + cross
    const fc=faces?'<img src="data/pics/smiley.png" alt="">':'', sd=faces?'<img src="data/pics/sad-face.png" alt="">':'';   // faces:true = a happy and a sad face in place of the tick and the cross (Arabic u2l1 ex 2, Marwa 2026-11-06)
    [[true,'yes',faces?fc:Q_TICK,'It matches'],[false,'no',faces?sd:Q_CROSS,'It does not match']].forEach(([v,c,ic,l])=>{
      const b=el('button','rb qbtn '+c+(faces?' qface':''),ic); b.setAttribute('aria-label',l); b.addEventListener('click',()=>qAnswer(b,v===q.answer,v)); ans.append(b); }); },
  help:(q,w)=>[$(q.answer?'.qans .qbtn.yes':'.qans .qbtn.no',w)].filter(Boolean)};
// the match board: built once per set; each right picture joined moves on to the next star without rebuilding it
function qBoard(w,q,i,run){
  const s=q.set; carFrac(i/qz.list.length); qLayout();
  if(w._board===s) return;
  w._board=s; const play=$('.qplay',w); play.innerHTML=''; $('.qans',w).innerHTML='';
  QM[s.type].draw(w,s,play,run);
}
// match / circle: the pictures (or words) on one board like the book, the letter / picture in the middle when the set has one
function qPicBoard(w,s,play,run){
  const b=el('div','qboard'); if(s.bigP) b.classList.add('bigP'); if(s.dense) b.classList.add('dense');   /* "dense": many small options (the book's 28-letter board, Arabic u3l10 p113): smaller buttons so rows of 6 never overlap */ if(s.type==='circle'||qCircleTask(s)) b.classList.add('ring'); if(s.mark==='tick') b.classList.add('tickmk');   // "mark":"tick" (circle): a small green check under the tapped item, not a ring (book: put a ✓ under the letter, Ahmed 2026-11-06)   // the book says "circle": a ring round the picture, never a line (Marwa 2026-11-04)   // "bigP": bigger pictures on tall screens (with "posP" per item)
  if(s.centerPic){ const c=el('div','qcenter pic',`<img src="${R_Q(s.centerPic)}" alt="">`); { const ca=(s.centerAtP&&!$('#lesson').classList.contains('q-land'))?s.centerAtP:s.centerAt; if(ca){ c.style.setProperty('--cx',ca[0]); c.style.setProperty('--cy',ca[1]); } } b.append(c); }   // "centerPic": a picture to match (book: circle the SIMILAR picture)
  if(s.center){ const c=el('button','qcenter',`<span>${s.center}</span>`); c.setAttribute('aria-label','Letter '+s.center); c.addEventListener('click',()=>qSound(s.centerSrc,s.center[0]));
    if(s._cAt) b.classList.add('cgrid');
    { const ca=s._cAt||((s.centerAtP&&!$('#lesson').classList.contains('q-land'))?s.centerAtP:s.centerAt); if(ca){ c.style.setProperty('--cx',ca[0]); c.style.setProperty('--cy',ca[1]); } }   // "centerAt"/"centerAtP" (landscape / portrait) also place a LETTER in the middle, like a centre picture
    b.append(c); }
  b._items=s.items;
  s.items.forEach(it=>{ const p=el('button','qmp'+(it.picSrc?'':' tx'),(it.picSrc?`<img src="${it.picSrc}" alt="">`+(it.text?`<b class="qpt">${it.text}</b>`:''):`<b>${it.word}</b>`)+`<span class="qmark"></span>`); p.setAttribute('aria-label',it.word);   // a word-only option (book: circle the different WORD)
    if(!it.picSrc&&it.audio&&it.src){ const sp=el('span','qsay qmsay',typeof SAY_LN==='string'?SAY_LN:ICON.sound); sp.setAttribute('role','button'); sp.setAttribute('aria-label','Listen'); sp.addEventListener('click',e=>{ e.stopPropagation(); if(!qz.busy) qSound(it.src,it.word); }); p.prepend(sp); }   // a word to find gets its Listen speaker (Ahmed 2026-11-09, all word boards): a child who cannot read it hears it before choosing; a tap on the speaker never circles
    const ps=it.posP&&!$('#lesson').classList.contains('q-land')?it.posP:it.pos; p.style.left=`clamp(calc(var(--w) / 2), ${ps[0]}%, calc(100% - var(--w) / 2))`; p.style.top=`clamp(calc(var(--w) / 2), ${ps[1]}%, calc(100% - var(--w) / 2))`; p.addEventListener('click',()=>qMatch(p,it,s)); b.append(p); });
  play.append(b); qFitBoard(b); requestAnimationFrame(()=>qFitBoard(b));
  // the first time: read the instruction, then the letter's sound
  const first=qNewEx(); setTimeout(async()=>{ if(run!==qz.run||!inQ()) return; if(first) await qTask(); if(s.center&&qz.list[qz.i]&&qz.list[qz.i].set===s&&inQ()) qSound(s.centerSrc,s.center[0]); },350);
}
// BIGGEST pictures that fit (Marwa 2026-11-08, ALL subjects): a board of pictures sizes every picture from the room it has: as big as the nearest
// neighbours / the letter in the middle / the board edges allow (squares never overlap), so a page with room never shows tiny pictures. Looks at the pictures
// only (a board with words keeps its own sizes); --wfit is read by css/quiz.css (.qmp), re-run on every resize.
function qFitBoard(b){ b=b||$('.qboard'); if(!b||b.classList.contains('dense')||b.querySelector('.qmp.tx')) return;
  const B=b.getBoundingClientRect(); if(!B.width||!B.height) return; const its=[...b.querySelectorAll('.qmp')], c=b.querySelector('.qcenter'); if(!its.length) return;
  const pts=its.map((e,k)=>{ const it=b._items&&b._items[k]; const ps=it?((it.posP&&!$('#lesson').classList.contains('q-land'))?it.posP:it.pos):null; return ps?[ps[0]*B.width/100,ps[1]*B.height/100]:null; });
  if(pts.some(p=>!p)) return;
  let w=Math.min(B.width,B.height)*.92; const cw=c?c.getBoundingClientRect().width:0; if(c&&c.classList.contains('pic')) return;
  for(let i=0;i<pts.length;i++){ for(let j=i+1;j<pts.length;j++){ w=Math.min(w,Math.max(Math.abs(pts[i][0]-pts[j][0]),Math.abs(pts[i][1]-pts[j][1]))*.94); }
    if(c){ const cr=c.getBoundingClientRect(), cx=cr.left+cr.width/2-B.left, cy=cr.top+cr.height/2-B.top; w=Math.min(w,(2*Math.max(Math.abs(pts[i][0]-cx),Math.abs(pts[i][1]-cy))-cw)*.94); } }
  const lo=Math.min(B.width*.2,B.height*.3)*.7; b.style.setProperty('--wfit',Math.max(lo,w).toFixed(0)+'px'); }
// the lines of the joined pictures, worked out again when the screen changes size
function qLines(fresh){ const bd=$('.qboard'); if(!bd||$('.quiz').dataset.type!=='match'||bd.classList.contains('ring')) return; const c=$('.qcenter span',bd); if(!c) return; const B=bd.getBoundingClientRect();
  const mid=e=>{ const r=e.getBoundingClientRect(); return [r.left+r.width/2-B.left,r.top+r.height/2-B.top]; }, [x2,y2]=mid(c);
  $$('.qmp.done',bd).forEach(p=>{ let ln=p._line; if(!ln){ ln=p._line=el('i','qline'); bd.prepend(ln); }
    const [x1,y1]=mid(p), len=Math.hypot(x2-x1,y2-y1);
    ln.style.cssText=`left:${x1}px;top:${y1}px;width:${len}px;transform:rotate(${Math.atan2(y2-y1,x2-x1)}rad)`+(p===fresh?' scaleX(0)':'');
    if(p===fresh) requestAnimationFrame(()=>requestAnimationFrame(()=>{ ln.style.transform=`rotate(${Math.atan2(y2-y1,x2-x1)}rad) scaleX(1)`; })); });
}
// the same for every model: a right answer lights its progress star and moves the car on; a wrong one gives the soft alarm + a shake
function qStar(){ const d=$(`.qdots i[data-i="${qz.i}"]`); if(d){ d.innerHTML=STAR(true); d.classList.add('got'); if(anim) G.fromTo(d,{scale:1.8},{scale:1,duration:.6,ease:'elastic.out(1.2,.4)'}); } carFrac((qz.i+1)/qz.list.length); lnavPaint(); }
const qCross=b=>{ const m=$('.qmark',b); if(!m) return; m.className='qmark bad'; m.innerHTML=Q_CROSS; setTimeout(()=>{ m.className='qmark'; m.innerHTML=''; },700); };   // a wrong picture: a red cross for a moment
function qBad(b){ tone(170,'square',.06,.18); if(anim) G.fromTo(b,{x:-9},{x:0,duration:.5,ease:'elastic.out(1.5,.25)'}); }
function qSound(src,text){ vStop(); if(Array.isArray(src)){ const vr=vs.run; return src.reduce((p,f)=>p.then(()=>{ if(vr===vs.run) return playFile(f); }),Promise.resolve()).catch(()=>{}); } if(alIsDe()) return (src?playFile(src):Promise.resolve()).catch(()=>{});   /* German: never a machine/English voice, only the Conrad clip */
  return (src?playFile(src).catch(()=>tts(text,isAr()?'ar':'en',.75)):tts(text,isAr()?'ar':'en',.75)).catch(()=>{}); }
async function qMatch(btn,it,s){
  if(qz.busy) return; hideHint();
  if(btn.classList.contains('done')) return s.silent?null:qSound(it.src,it.word);
  if(!it.answer){
    qCross(btn); return qBad(btn);
  }
  const run=qz.run, more=qSetMoreAfter(s); btn.classList.add('done'); if(!more) qz.busy=true;
  // a line from the picture to the letter in the middle, drawn out like a pencil line
  const ring=btn.closest('.qboard.ring'); if(!ring) qLines(btn);
  if(ring&&anim) G.fromTo(btn,{'--ring':1.5},{'--ring':1,duration:.4,ease:'back.out(2)'});
  const said=s.silent?null:qSound(it.src,it.word);
  if(qMore(s)) return celebrate(btn);
  try{ await said; }catch(_){}   // the LAST answer of the board is read to the end, THEN the celebration (Ahmed 2026-12-29)
  if(run!==qz.run) return; celebrate(btn); return qDone(s,run,1100);
}
// a right answer of a board that has more answers still to find: its star, and on to the next one at once (nothing waits, so the child can tap the next right picture straight away)
const qBoardHelp=(q,w)=>{ const s=q.set, ps=$$('.qmp',w), it=s.items.find((x,k)=>x.answer&&ps[k]&&!ps[k].classList.contains('done')); return it?[ps[s.items.indexOf(it)]]:[]; };
QM.match={sheet:'board', draw:qPicBoard, help:qBoardHelp};
QM.circle={sheet:'board', draw:qPicBoard, help:qBoardHelp};
const qSetMoreAfter=s=>qz.i+1<qz.list.length&&qz.list[qz.i+1].set===s;
function qMore(s){ const next=qz.i+1; if(next>=qz.list.length||qz.list[next].set!==s) return false;
  qStar(); qz.i=next; qCur(next);
  lnavPaint(); return true; }
// one more right answer of a board: its star, then on to the next one (the same board stays when the exercise has more)
async function qDone(s,run,ms){
  qStar();
  await new Promise(r=>setTimeout(r,ms)); await qIdle(run); if(run!==qz.run||!inQ()) return;
  const next=qz.i+1;
  if(next>=qz.list.length){ qz.busy=false; award(LESSON.id,qKey()); return; }
  if(qz.list[next].set!==s) await new Promise(r=>setTimeout(r,500)); if(run!==qz.run||!inQ()) return;
  qGo(next);
}
// the hidden text box for "type" questions: one box kept while the questions change, so the keyboard does not close between words
function qFocus(){ const wd=$('.qword'); if(!wd) return; let inp=$('#qin');
  if(!inp){ inp=el('input','qin'); Object.assign(inp,{type:'text',id:'qin',autocomplete:'off',spellcheck:false});
    ['autocorrect','autocapitalize'].forEach(a=>inp.setAttribute(a,'off')); inp.setAttribute('enterkeyhint','done'); inp.setAttribute('aria-label','Type the missing letter');
    inp.addEventListener('input',()=>{ const ch=inp.value.replace(/\s/g,'').slice(-1); inp.value=''; qTyped(ch); });
    inp.addEventListener('focus',()=>wd.classList.add('focus')); inp.addEventListener('blur',()=>wd.classList.remove('focus'));
    wd.append(inp); }
  { const q=qz.list[qz.i]; wsInput(inp,q&&q.word); }   // English word: English keyboard (js/wordslots.js)
  inp.focus({preventScroll:true}); }
function qTyped(ch){ const q=qz.list[qz.i]; if(!ch||qz.busy||!q||q.set.type!=='type') return;
  const gap=$('.qword .qgap:not(.got)'), gi=gap&&gap.dataset.i!=null&&q.gaps?+gap.dataset.i:null, want=gap&&gap.textContent?gap.textContent:(gi!=null?q.word[gi]:q.answer), right=sameLetter(normDigits(ch),String(want));   // the truth is the letter the child SEES missing (the gap's own letter); q.answer is only a fallback (Marwa 2026-11-05: ch_ir showed the i missing but wanted a)
  if(right&&q.gaps&&$$('.qword .qgap:not(.got)').length>1){ gap.classList.remove('bad','hid','cur'); gap.classList.add('got'); wsCur($('.qword .ws')); tone(660,'sine',.05,.12); if(anim) G.fromTo(gap,{scale:1.4},{scale:1,duration:.35,ease:'back.out(3)'}); return; }   // one gap filled, more to go
  if(!right&&gap) wsBad(gap);   // a wrong letter is never written: the place only shakes
  qAnswer(gap||$('.qword'),right); }
// a computer keyboard works even when the text box lost focus (e.g. after tapping the speaker)
addEventListener('keydown',e=>{ if(!inQ()||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1) return; const q=qz.list[qz.i];
  if(!q||q.set.type!=='type'||document.activeElement&&document.activeElement.id==='qin') return; e.preventDefault(); qTyped(normDigits(e.key)); });
// Ahmed 2026-11-16 (all subjects): a question with a Listen speaker plays it by itself (after a tap anywhere iOS allows it); the speaker stays for replay; "autoSay":false in data opts one out.
// Never two sounds: qGo/stopVoice stop everything first, every play starts with vStop(), and each auto start checks run===qz.run&&inQ() so nothing starts after the child left.
/* Ahmed 2026-12-04: a question where the child BUILDS the answer (arrange the words, build the word) never reads that answer by itself after the header:
   the answer is spoken only by the speaker beside the answer line, or when the child builds it right. "autoSay":true in the data opts a question back in. */
const qAnswerBuild=q=>/^(arrange|build)$/.test(q.set.type);
/* Ahmed 2026-12-04 (Fix 15, ALL types): the app never reads by itself something the child must answer. It plays by itself only what is the QUESTION
   (askAudio / ask / header-only / a listening task "Listen and ..." / data "autoSay":true). A speaker that would read the item's own word/sound (the answer) plays only on a tap or after a right answer. */
const qListenQ=q=>/^\s*(listen|استمع|اسمع|أستمع|أسمع|نستمع|نسمع)/i.test(String(q.set.task||''));
/* Fix 23 (Ahmed 2026-12-04): after the HEAD, the QUESTION / INSTRUCTION text (q.ask, q.askAudio: "هات من العبارة كلمة بها حرف (د)") is read by itself, in order head -> question;
   the ANSWER (the item's own word/sound the child must give, pick, build or write) and the CONTENT to read/listen to (passage, sentence) play only on their speaker tap (or as feedback after a right answer).
   A "Listen and ..." head means the sound itself is the question, so it plays. */
const qSpeaksQuestion=q=>q.autoSay===true||qListenQ(q)||!!(q.askAudio||q.ask);
const qAuto=q=>q.autoSay!==false&&!q.solved&&!qWriteQ(q)&&(q.autoSay===true||!qAnswerBuild(q))&&qSpeaksQuestion(q);
// Ahmed 2026-11-16: writing questions ("read then write" / اقرأ ثم اكتب, writing on dots, typing the word) stay manual: the child reads the word herself and writes it; only the speaker reads it on a tap
const qWriteQ=q=>{ const k=String(q.set.task||''); return /^(write|type|mwrite)$/.test(q.set.type)||(/write|اكتب|أكتب|نكتب|نكتب/i.test(k)&&!/^\s*listen/i.test(k)); };   // "Listen and write" keeps its autoplay: the sound is the question
const qChoiceLike=t=>t==='choice'||(QM[t]||{}).frame==='choice';   // choice and the types that ride its frame (QM.<t>.frame)
const qHdrOnly=q=>q.askTask||(qChoiceLike(q.set.type)&&!q.askAudio&&!q.ask);   // that speaker only re-reads the header, which a new exercise just read
function qSay(){ const q=qz.list[qz.i]; if(!q) return; vStop(); const w=$('.qword'); if(!w) return; w.classList.add('lit');
  if(q.sayFn&&!q.solved) return q.sayFn();   // English AL: the question read with a pause where the blank is
  const done=()=>{ const x=$('.qword'); if(x) x.classList.remove('lit'); };
  if((q.askTask||(qChoiceLike(q.set.type)&&!q.askAudio&&!q.ask))&&!q.solved) return qTask().then(done,done);   // a choice with no question text of its own ("choose the title of the nasheed"): the speaker reads the exercise header only, never the item's sound (the answer / the whole nasheed) (Marwa 2026-11-05)
  if(q.askAudio&&!q.solved) return qSound(R_Q(q.askAudio),'').then(done,done);   // the QUESTION (with all its choices), never the answer: tools/lessons/choice_ask_audio.py; Arabic = a library slot, silent until recorded
  if(q.ask&&!q.solved) return tts(q.ask,isAr()?'ar':'en',.75).then(done,done);   // "q.ask": the question read without its answer (the full sentence is said once it is solved)
  if(!q.audio&&(q.word==null||q.word==='')) return qTask().then(done,done);   // a question with no word of its own (colour / explain pages): the speaker reads the exercise head, never the text «undefined» (Ahmed 2026-12-22)
  return (q.audio?playFile(q.audio).catch(()=>tts(q.word,isAr()?'ar':'en',.75)):tts(q.word,isAr()?'ar':'en',.75)).then(done,done); }
// read the exercise instruction aloud (its line lights up while it plays)
/* the keyboard-writing question with its words in brackets ("... ثم أكتبها: ( أمي - أبي )"): the words stand in their own fixed block ABOVE the question, the question line itself stays short (Ahmed 2026-11-16).
   Its recording: "taskAudioShort" (the question without the bracket words) when the lesson has it, else the old "taskAudio". */
function qBank(s){ const t=String(s.task||''), m=['write','type'].includes(s.type)&&t.match(/\s*[:：]?\s*[\(（]([^()（）]+)[\)）]\s*$/);
  if(!m) return {task:t,words:[]}; const words=m[1].split(/\s+[-–—]\s+/).map(x=>x.trim()).filter(Boolean); return words.length>1?{task:t.slice(0,m.index).trim(),words}:{task:t,words:[]}; }
function qTask(){ const q=qz.list[qz.i]; if(!q) return Promise.resolve(); vStop(); const t=$('.qtask'); if(t) t.classList.add('lit');
  const done=()=>{ const x=$('.qtask'); if(x) x.classList.remove('lit'); };
  const ts=q.set.taskSrc, fb=()=>tts(q.set.taskSay||q.set.task,isAr()?'ar':'en',.85);   // Fix 24: taskSay = the spoken head where a symbol is named ("(✓)" -> "صَحّ"); the screen text stays
  if(!ts) return fb().then(done,done);   // no task recording: never ask for a file called "undefined"
  const vr=vs.run, play=Array.isArray(ts)?ts.reduce((p,u,k)=>p.then(()=>{ if(qz.list[qz.i]!==q||vr!==vs.run) return; return (k?new Promise(r=>setTimeout(r,120)):Promise.resolve()).then(()=>playFile(u)); }),Promise.resolve()):playFile(ts);
  return play.catch(fb).then(done,done); }
function qStamp(pic,cross){
  const m=$('.qmark',pic); m.className='qmark good'; m.innerHTML=cross?Q_CROSS:Q_TICK;
  if(anim){ const p=$('path',m), len=p.getTotalLength(); G.fromTo(m,{scale:1.6},{scale:1,duration:.35,ease:'back.out(3)'}); G.fromTo(p,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:.35,ease:'power2.out'}); }
}
async function qAnswer(btn,right,said){
  if(qz.busy) return; hideHint(); const run=qz.run, q=qz.list[qz.i];
  if(!right){
    if(q.set.type==='pick') qCross(btn);
    return qBad(btn);
  }
  qz.busy=true; vStop();
  if(q.set.type==='pick'){ if(q.set.mark==='ring') qRing(btn); else qStamp(btn,false); } else { btn.classList.add('on'); if(btn.classList.contains('qch')&&qCircleTask(q.set)) qRing(btn); qStamp($('.qpic.one'),said===false); }
  $$('.qword .qgap:not(.got)').forEach(gap=>{ gap.classList.remove('bad','hid','cur','peek'); gap.classList.add('got'); if(anim) G.fromTo(gap,{scale:1.4},{scale:1,duration:.4,ease:'back.out(3)'}); });
  $$('.qpic').forEach(p=>p!==btn&&q.set.type==='pick'&&p.classList.add('dim'));
  celebrate(q.set.type==='pick'?btn:$('.qpic.one'));
  qStar();
  await new Promise(r=>setTimeout(r,500)); if(run!==qz.run) return;
  await new Promise(r=>setTimeout(r,900)); await qIdle(run); if(run!==qz.run||!inQ()) return;
  if(qz.i+1<qz.list.length) qGo(qz.i+1); else { qz.busy=false; award(LESSON.id,qKey()); }
}
/* portrait or landscape, from the screen size WITHOUT the keyboard (same idea as the vocabulary page): the page does not change when it opens */
const qScr={w:innerWidth,h:innerHeight};
function qLayout(){ const L=$('#lesson'); if(!L) return;
  const typing=document.activeElement&&document.activeElement.id==='qin';
  if(innerWidth!==qScr.w||innerHeight>qScr.h||!typing){ qScr.w=innerWidth; qScr.h=innerHeight; }
  const land=qScr.w>qScr.h*1.1;
  L.classList.toggle('q-land',land); L.classList.toggle('q-port',!land); L.classList.toggle('q-short',land&&qScr.h<500);
  // wide screens: the choices go right beside the picture (inside the picture row), so the child sees what to do
  const wr=$('.quiz'), ans=$('.qans'), pla=$('.qplay');
  if(wr&&ans&&pla){ const side=land&&!!(QM[wr.dataset.type]||{}).side; if(side&&ans.parentElement!==pla) pla.append(ans); else if(!side&&ans.parentElement===pla) wr.append(ans); }
  qLinkRefresh(land);
  // two pictures: side by side, or one above the other when that makes them bigger (tall phones)
  const pl=$('.qplay'); if(!pl) return; pl.classList.remove('stack'); if(wr&&(QM[wr.dataset.type]||{}).fit===0) return; const w=pl.clientWidth, h=pl.clientHeight, a=.8;
  pl.classList.toggle('stack', Math.min(w,h/2*a) > Math.min(w/2,h*a)*1.15); }
addEventListener('resize',()=>{ if(inQ()){ qLayout(); qLines(); qFitBoard(); } });

/* link: words in one row, pictures in the other (or two columns); a line joins a word to its picture */
function qLinkBoard(w,s,play,run){
  const n=s.items.length, bd=el('div','qlink'); bd.dataset.n=n; bd.style.setProperty('--n',n); bd._set=s; bd._pairs=[];
  const wd=el('div','qlw'), pc=el('div','qlp');
  let ord=s.items.map((_,k)=>k); for(let t=0;t<30;t++){ ord.sort(()=>Math.random()-.5); if(n<2||ord.every((v,k)=>v!==k)) break; }   // the pictures are not under their own words
  s.items.forEach((it,k)=>{ const b=el('button','qlk qlkw'+(it.wpicSrc?' pw':''),(it.wpicSrc?`<img src="${it.wpicSrc}" alt="" draggable="false">`:`<b>${it.word}</b>`)+`${it.rel?`<small class="qrel">${it.rel}</small>`:''}`); b.dataset.k=k; b.setAttribute('aria-label',it.word); wd.append(b); });
  ord.forEach(k=>{ const it=s.items[k], b=el('button','qlk qlkp'+(it.picSrc?'':' tx'),it.picSrc?`<img src="${it.picSrc}" alt="" draggable="false">`:`<b>${it.text2}</b>`); b.dataset.k=k; b.setAttribute('aria-label',it.picSrc?'Picture':it.text2); pc.append(b); });   // "text2": a word to join instead of a picture
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','qlsvg');
  bd.append(wd,pc,svg); play.append(bd);
  s.items.forEach(it=>[it.src,it.src2,it.psrc,...(it.fullSrc||[])].flat().filter(Boolean).forEach(f=>warmFile(f)));   // every sound of the board is ready before the first join
  let drag=null, sel=null; const rel=(x,y)=>{ const B=bd.getBoundingClientRect(); return [x-B.left,y-B.top]; };
  const kind=b=>b.classList.contains('qlkw')?'w':'p';
  const tmp=()=>{ let l=$('.qtmp',svg); if(!l){ l=document.createElementNS('http://www.w3.org/2000/svg','line'); l.setAttribute('class','qtmp'); svg.append(l); } return l; };
  const clearSel=()=>{ if(sel){ sel.classList.remove('sel'); sel=null; } };
  bd.addEventListener('pointerdown',e=>{ const b=e.target.closest('.qlk'); if(!b||qz.busy) return; e.preventDefault(); hideHint();
    const it=s.items[+b.dataset.k];
    if(b.classList.contains('done')){ if(kind(b)==='w'||b.classList.contains('tx')) qLinkSay(it); else if(it.psrc) qSound(it.psrc,''); return; }
    drag={b,x:e.clientX,y:e.clientY,moved:false}; try{ bd.setPointerCapture(e.pointerId); }catch(_){} });
  bd.addEventListener('pointermove',e=>{ if(!drag) return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return; drag.moved=true;
    const [a,b]=qAnchor(bd,drag.b,kind(drag.b)==='w'), [x,y]=rel(e.clientX,e.clientY), l=tmp(); l.setAttribute('x1',a); l.setAttribute('y1',b); l.setAttribute('x2',x); l.setAttribute('y2',y); });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; const l=$('.qtmp',svg); if(l) l.remove();
    const t=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY); let tb=t&&t.closest&&t.closest('.qlk');
    if(e.type==='pointerup'&&(!tb||kind(tb)===kind(d.b))){   // dropped near, not exactly on: join the closest free one of the other row (whole word / whole picture area counts)
      let best=null,bd2=1e9; $$('.qlk',bd).forEach(c=>{ if(kind(c)===kind(d.b)||c.classList.contains('done')) return; const r=c.getBoundingClientRect(), dx=Math.max(r.left-e.clientX,0,e.clientX-r.right), dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom), dd=Math.hypot(dx,dy); if(dd<bd2){ bd2=dd; best=c; } });
      tb=bd2<=60?best:null; }
    if(e.type==='pointercancel') return;
    if(d.moved){ clearSel(); if(tb&&tb!==d.b&&kind(tb)!==kind(d.b)&&!tb.classList.contains('done')) qLinkTry(bd,s,d.b,tb,run); return; }
    // a tap: pick it up (a word also says itself), or join it to the one picked before
    if(kind(d.b)==='w'){ const it=s.items[+d.b.dataset.k]; qSound(it.src,it.word); } else if(s.items[+d.b.dataset.k].psrc&&!d.b.classList.contains('tx')){ const it=s.items[+d.b.dataset.k]; qSound(it.psrc,''); } else if(d.b.classList.contains('tx')){ const it=s.items[+d.b.dataset.k]; qSound(it.src2||it.src,it.text2); }
    if(sel&&sel!==d.b&&kind(sel)!==kind(d.b)){ const a=sel; clearSel(); qLinkTry(bd,s,a,d.b,run); return; }
    if(sel===d.b){ clearSel(); return; }
    clearSel(); sel=d.b; d.b.classList.add('sel'); };
  bd.addEventListener('pointerup',end); bd.addEventListener('pointercancel',end);
  qLinkRefresh(L$().classList.contains('q-land'));
  if(qNewEx()) setTimeout(async()=>{ if(run!==qz.run||!inQ()) return; await qTask(); },350);
}
const L$=()=>$('#lesson');
QM.link={sheet:'board', fit:0, draw:qLinkBoard, help:(q,w)=>{ const bd=$('.qlink',w); if(!bd) return []; const wb=$$('.qlkw',bd).find(b=>!b.classList.contains('done')); return wb?[wb,$$('.qlkp',bd).find(b=>b.dataset.k===wb.dataset.k)].filter(Boolean):[]; }};
const qNewEx=()=>{ const i=qz.i; return i<=0||qGrp(qz.list[i-1].set)!==qGrp(qz.list[i].set)||qz.list[i-1].set.task!==qz.list[i].set.task; };   // the instruction is read only when a new exercise starts, not for each part of it
// where a line leaves a word / arrives at a picture (bottom / top in rows, right / left in columns), in the board's own pixels
function qAnchor(bd,b,isWord){ const B=bd.getBoundingClientRect(), r=b.getBoundingClientRect(), cols=bd.classList.contains('cols');
  return cols?[(isWord?r.right:r.left)-B.left, r.top+r.height/2-B.top]:[r.left+r.width/2-B.left,(isWord?r.bottom:r.top)-B.top]; }
function qLinkLine(bd,wb,pb,cls){ const svg=$('.qlsvg',bd), l=document.createElementNS('http://www.w3.org/2000/svg','line'); l.setAttribute('class',cls||'qlj');
  const [x1,y1]=qAnchor(bd,wb,true), [x2,y2]=qAnchor(bd,pb,false); [['x1',x1],['y1',y1],['x2',x2],['y2',y2]].forEach(([k,v])=>l.setAttribute(k,v)); svg.append(l); return l; }
function qLinkLines(){ const bd=$('.qlink'); if(!bd) return; $$('.qlj',bd).forEach(l=>l.remove()); bd._pairs.forEach(([wb,pb])=>qLinkLine(bd,wb,pb)); }
// words and pictures as big as the board allows; rows or columns follow the screen
function qLinkRefresh(land){ const bd=$('.qlink'); if(!bd) return; const s=bd._set, n=s.items.length;
  const wordsOnly=s.items.every(it=>!it.picSrc&&!it.wpicSrc);   // word-to-word joins (meaning / plural): in portrait two columns, so the words can be BIG with room for the dots (Ahmed 2026-11-09)
  const mx=Math.max(...s.items.map(it=>Math.max(it.word.length,(it.text2||'').length))), sent=!land&&s.items.some(it=>it.word.split(/\s+/).length>=3&&it.word.length>16);   // whole sentences do not fit side by side on a tall screen (Ahmed 2026-11-09)
  const lpRows=innerWidth<600&&s.items.every(it=>it.picSrc&&(/^\S$/u.test(it.word)||/^\d+$/.test(it.word)||/cpic=1/.test(it.picSrc)));   /* letter-picture / number-picture / counting boards keep ROWS on a phone (Ahmed 2026-12-18); every other board with 4+ items = two columns */
  bd.classList.toggle('cols',s.layout==='cols'||wordsOnly||(!land&&((n>=4&&!lpRows)||sent))); bd.classList.toggle('sent',sent&&!wordsOnly); bd.classList.toggle('tcols',wordsOnly); bd.classList.toggle('wrapw',!wordsOnly&&s.items.some(it=>it.picSrc&&/\D/.test(it.word)&&it.word.length>=5));   /* text-to-text joins (Ahmed 2026-12-08): ALWAYS two equal columns in every orientation, text wraps inside its box with safe padding, clear gap in the middle for the lines */
  const B=bd.getBoundingClientRect(), cols=bd.classList.contains('cols');
  const cw=cols?B.width*.4:(B.width-(n-1)*8)/n-14, rh=cols?B.height/n*.5:40;
  const gp=parseFloat(getComputedStyle(cols?bd:($('.qlw',bd)||bd)).columnGap)||0, colW=cols?(B.width-gp)/2:(B.width-(n-1)*gp)/n;   // the room one word box really has
  let fs=Math.max(12,Math.min(isAr()?48:32,cw/(.6*mx),rh*1.1,colW/(1.12*(.6*mx+1.2))));
  if(wordsOnly) fs=14;   /* tcols: the grow loop below finds the biggest size that fits */
  if(sent) fs=Math.max(14,Math.min(26,colW/(.6*mx/2.4),rh*.55));   // 2-3 wrapped lines per sentence
  if(cols&&wordsOnly) fs=Math.max(fs,Math.min(38,colW/3.2,rh*1.1));   // big words: the fit loop below shrinks it if a word does not fit
  { const longW=cols&&!wordsOnly&&mx>5; bd.style.setProperty('--wc',longW?'1fr':''); bd.style.setProperty('--pc',longW?'1fr':''); bd.style.setProperty('--ww',longW?'100%':''); }   /* long words beside pictures get a wider column (Ahmed 2026-12-08) */
  bd.style.setProperty('--fs',fs+'px');
  // the WHOLE word must sit inside its rectangle: shrink until the widest text fits its box (never cut, never over the connector dot)
  const badFit=()=>$$('.qlkw,.qlkp.tx',bd).some(bx=>{ const b=$('b',bx), cs=getComputedStyle(bx); return b&&(b.scrollWidth>bx.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)+1||b.getBoundingClientRect().bottom>bd.getBoundingClientRect().bottom+1||b.getBoundingClientRect().height>bx.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)+1||(sent&&bx.offsetHeight>(cols?B.height/n*.96:B.height*(land?.5:.38)))||[...bx.children].reduce((t,c)=>t+c.getBoundingClientRect().height,0)>bx.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)+1||(!cols&&!wordsOnly&&bx.classList.contains('qlkw')&&!bx.classList.contains('pw')&&bx.offsetHeight>B.height*.42)); });
  /* FIT RULE (Ahmed 2026-12-04, both orientations): the text is as BIG as its box allows and never outside it: grow while it still fits, then shrink until it does */
  if(!badFit()){ const cap=wordsOnly?(isAr()?44:42):sent?(isAr()?34:30):(isAr()?52:36);  /* Fix 25: sentences grow too */ for(let k=0;k<30&&fs<cap;k++){ fs+=2; bd.style.setProperty('--fs',fs+'px'); if(badFit()){ fs-=2; bd.style.setProperty('--fs',fs+'px'); break; } } }
  for(let k=0;k<40&&fs>10;k++){ if(!badFit()) break; fs-=1; bd.style.setProperty('--fs',fs+'px'); }
  qLinkUnify(bd); qLinkLines(); }
/* picture cards: repeated units (counts, e.g. the ants of a count picture) AND a plain single picture of the same exercise show the unit at ONE size = the one that fits the fullest card; never one big and one small.
   An exercise with no count picture: each picture just fits its own card (CSS). */
function qLinkUnify(bd){ const cards=$$('.qlkp:not(.tx),.qlkw.pw',bd), ims=cards.map(c=>$('img',c)).filter(Boolean); if(!ims.length) return;
  if(ims.some(i=>!i.naturalWidth)){ Promise.all(ims.map(i=>i.decode?i.decode().catch(()=>0):0)).then(()=>{ if(bd.isConnected){ qLinkUnify(bd); qLinkLines(); } }); return; }
  qLinkHug(bd,cards); }
/* OBJECT vs SCENE (Ahmed 2026-12-10, every connect board, all subjects, both apps): a SCENE picture (opaque, already square/rectangular with its own thin frame) IS the card: the card hugs it exactly, no empty strip.
   An OBJECT picture (transparent cut-out, shape, count picture) sits CENTRED with padding in a normal box; ALL object boxes of a board have ONE size (like the boxes of the other side), never a box hugging the object. */
function qLinkScene(i){ if(i.dataset.sc!=null) return i.dataset.sc==='1'; let sc;
  if(/cpic=1/.test(i.src)) sc=false;
  else if(/\.png(\?|#|$)/i.test((i.getAttribute('src')||'').split('#')[0])) sc=/(^|\/)sc-[^\/]*$/i.test((i.getAttribute('src')||'').split(/[?#]/)[0]);   /* png = cut-out / shape = OBJECT even when it fills its whole rectangle (door, notebook, blue rectangle); only sc-* captures are scenes (Ahmed 2026-12-18) */
  else try{ const W=24, H=Math.max(8,Math.min(96,Math.round(W*i.naturalHeight/i.naturalWidth))), c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(i,0,0,W,H); const d=x.getImageData(0,0,W,H).data; let n=0,t=0;
    for(let py=0;py<H;py++) for(let px=0;px<W;px++){ if(py&&py<H-1&&px&&px<W-1) continue; t++; if(d[(py*W+px)*4+3]>235) n++; } sc=n/t>.9; }
  catch(_){ sc=!/\.png(\?|$)/i.test(i.getAttribute('src')||''); }
  i.dataset.sc=sc?'1':'0'; return sc; }
/* FRAMES HUG THE PICTURE (Ahmed 2026-12-10): every picture card of a connect board (pictures row/column AND picture-words) is exactly as big as its picture
   (same border all round, no white gaps), the picture undistorted, sitting flush at the card's start (bottom row at the bottom, top row at the top, columns at their side).
   The card's grid cell gives the room; the picture takes the biggest size of its own shape inside it. Called by qLinkUnify (every refresh / resize). */
/* the room a picture card's grid cell gives (its row container minus gaps), before the card is sized */
function qLinkCell(bd,c){ const row=c.parentElement, cols=bd.classList.contains('cols'), rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16; if(!row) return null;
  const R=row.getBoundingClientRect(), rs=getComputedStyle(row), n=row.children.length||1, gx=parseFloat(rs.columnGap)||0, gy=parseFloat(rs.rowGap)||0, pw=(parseFloat(rs.paddingLeft)||0)+(parseFloat(rs.paddingRight)||0), ph=(parseFloat(rs.paddingTop)||0)+(parseFloat(rs.paddingBottom)||0);
  let cw=cols?R.width-pw:(R.width-pw-(n-1)*gx)/n-.75*rem, ch=cols?(R.height-ph-(n-1)*gy)/n:R.height-ph; return {cw:Math.min(cw,cols?cw:14*rem), ch:Math.min(ch,cols?9.5*rem:14*rem)}; }
function qLinkHug(bd,cards){ cards.forEach(c=>{ c.style.width=c.style.height=''; c.classList.remove('hug','obj'); delete c.dataset.hw; delete c.dataset.hh; const i=$('img',c); if(i){ i.style.removeProperty('width'); i.style.removeProperty('height'); } });
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16, pad=Math.round(.5*rem), objs=[], scenes=[];
  cards.forEach(c=>{ const i=$('img',c); if(!i||!i.naturalWidth) return; (qLinkScene(i)?scenes:objs).push(c); });
  if(objs.length&&scenes.length){ objs.push(...scenes); scenes.length=0; }   /* a board that MIXES objects / shapes with scene pictures: ALL tiles get the SAME white card, same size, picture centred (Ahmed 2026-12-18); a scenes-only board keeps card = picture */
  /* scenes: the card is exactly the picture */
  scenes.forEach(c=>{ const i=$('img',c), cl=qLinkCell(bd,c); if(!cl) return; const bw=parseFloat(getComputedStyle(c).borderTopWidth)||0, e=2*bw, {cw,ch}=cl, a=i.naturalWidth/i.naturalHeight;
    let w=Math.max(8,cw-e), h=w/a; if(h>ch-e){ h=Math.max(8,ch-e); w=h*a; } c.dataset.hw=Math.round(w+e); c.dataset.hh=Math.round(h+e); });
  scenes.forEach(c=>{ if(!c.dataset.hw) return; c.style.width=c.dataset.hw+'px'; c.style.height=c.dataset.hh+'px'; c.style.maxHeight='none'; c.style.maxWidth='none'; c.classList.add('hug'); });
  /* objects: ONE uniform box for all of them (roughly the size of the boxes of the other side), picture centred inside with padding */
  if(objs.length){ const cols=bd.classList.contains('cols'); let cw=0,ch=0; objs.forEach(c=>{ const cl=qLinkCell(bd,c); if(cl){ cw=Math.max(cw,cl.cw); ch=Math.max(ch,cl.ch); } }); if(!cw) return;
    const bw=parseFloat(getComputedStyle(objs[0]).borderTopWidth)||0, ref=$$('.qlkw:not(.pw),.qlkp.tx',bd).map(x=>x.getBoundingClientRect()).find(r=>r.width>20&&r.height>20);   /* same size as the boxes of the other side (Ahmed 2026-12-11: equal rectangles) */
    let w=Math.round(cols?Math.min(cw,16*rem):cw), h=Math.round(Math.min(ch,cols?w*.62:w*.8)); if(ref){ w=Math.round(ref.width); h=Math.round(ref.height); } const cp=objs.some(c=>/cpic=1/.test($('img',c).src));
    const fit=i=>{ const sc=/cpic=1/.test(i.src)?1:Math.min(1,260/Math.max(i.naturalWidth,i.naturalHeight)); return {nw:i.naturalWidth*sc,nh:i.naturalHeight*sc}; };
    const iw=w-2*bw-2*pad, ih=h-2*bw-2*pad; let k=Infinity; objs.forEach(c=>{ const f=fit($('img',c)); k=Math.min(k,iw/f.nw,ih/f.nh); }); if(cp) k=Math.min(k,2.5);   /* counted units + single pictures of the exercise share ONE unit size (the fullest card decides) */
    objs.forEach(c=>{ const i=$('img',c), f=fit(i), kk=cp?k:Math.min(iw/f.nw,ih/f.nh);
      c.style.width=w+'px'; c.style.height=h+'px'; c.style.maxHeight='none'; c.style.maxWidth='none'; c.classList.add('obj'); i.style.setProperty('width',Math.floor(f.nw*kk)+'px','important'); i.style.setProperty('height',Math.floor(f.nh*kk)+'px','important'); }); } }
/* what a joined pair says: "full" (whole phrase) if given; else, when the partner has its own recording ("audio2"), the word then the partner; else the word */
async function qLinkSay(it){ vStop(); const vr=vs.run; if(it.psrc){ for(const f of [it.src,it.psrc]){ if(vr!==vs.run) return; try{ await playFile(f); }catch(_){} } return; }   /* "paudio" = the picture's own word: a right join says the letter (with its harakah) then that word */ if(it.fullSrc&&it.fullSrc.length){ for(const f of it.fullSrc){ if(vr!==vs.run) return; try{ await playFile(f); }catch(_){} } return; } if(it.text2&&it.audio2&&it.src2&&it.src2!==it.src){ for(const f of [it.src,it.src2]){ if(vr!==vs.run) return; try{ await playFile(f); }catch(_){} } return; } return qSound(it.src,it.word); }
async function qLinkTry(bd,s,a,b){
  const run=qz.run;   // the board is kept from pair to pair, so it must use the question running NOW, not the one it was built in
  const wb=a.classList.contains('qlkw')?a:b, pb=wb===a?b:a, it=s.items[+wb.dataset.k];
  if(wb.dataset.k!==pb.dataset.k&&!(s.group&&(it.text2?s.items[+pb.dataset.k].text2===it.text2:it.pic&&s.items[+pb.dataset.k].word===it.word))){ const l=qLinkLine(bd,wb,pb,'qlj bad'); setTimeout(()=>l.remove(),500); return qBad([wb,pb]); }
  if(!qSetMoreAfter(s)) qz.busy=true; wb.classList.add('done'); pb.classList.add('done'); bd._pairs.push([wb,pb]);
  const l=qLinkLine(bd,wb,pb); if(anim){ const len=l.getTotalLength?l.getTotalLength():300; G.fromTo(l,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:.35,ease:'power2.out'}); }
  const said=qLinkSay(it);   // "full": the joined phrase of the pair (word + its partner), said on a right join
  if(qMore(s)) return celebrate(pb);
  try{ await said; }catch(_){}   // the LAST pair is read to the end (loading + playing), THEN the celebration, then the next page / award (Ahmed 2026-12-29)
  if(run!==qz.run) return; celebrate(pb); return qDone(s,run,900);
}
/* choice: tap the right word of the two; it gets a hand-drawn ring */
async function qChoose(btn,k,q){
  if(qz.busy) return; hideHint();
  if(k!==q.answer) return qBad(btn);
  qz.busy=true; q.solved=true; const run=qz.run; qRing(btn); btn.classList.add('on'); $$('.qans .qch').forEach(o=>o!==btn&&o.classList.add('dim')); { const bl=$('.qword .qblank'); if(bl){ bl.textContent=q.options[k]; bl.classList.add('got'); } } celebrate(btn); qSay();   // solved: now the whole answer sentence is said
  return qAdvance(run,1900);
}
async function qAdvance(run,ms,teach){   // teach = a teaching page (story, listening, explain): read to its end by itself it goes on by itself; after the child's own slide move (qz.manual) it stays (Ahmed 2026-12-08)
  qStar(); if(teach&&qz.manual){ qz.busy=false; return; }
  await new Promise(r=>setTimeout(r,ms)); await qIdle(run); if(run!==qz.run||!inQ()) return;
  if(qz.i+1<qz.list.length) qGo(qz.i+1); else { qz.busy=false; award(LESSON.id,qKey()); }
}
// the child "circles" it: a pink oval drawn round the picture or word
function qRing(el0){ const im=el0.classList.contains('qpic')&&$('img',el0);   // a picture button can be taller than its picture: ring the picture itself
  if(im){ const b=el0.getBoundingClientRect(), r=im.getBoundingClientRect(); el0.style.setProperty('--rt',(r.top-b.top)+'px'); el0.style.setProperty('--rb',(b.bottom-r.bottom)+'px'); el0.style.setProperty('--rl',(r.left-b.left)+'px'); el0.style.setProperty('--rr',(b.right-r.right)+'px'); }
  el0.classList.add('ringed'); if(anim) G.fromTo(el0,{'--ring':1.6},{'--ring':1,duration:.4,ease:'back.out(2)'}); }

/* Help (the same bulb for every model): the right answer lights up faintly for a moment, then fades away again.
   qHelpEls() = what the question's MODEL lights now (QM[type].help); nothing = no bulb. Models with their own help (write, qa, math keypads) say bulb:0 */
function qHelpEls(){ const q=qz.list[qz.i], w=$('.quiz'); if(!q||!w||qz.busy) return []; const m=QM[q.set.type];
  return m&&m.help&&m.bulb!==0?m.help(q,w).filter(Boolean):[]; }
// a type with its own Help bulb (write, math) puts it at the right of the row above the tabs, where the generic bulb stands
// the question text takes the whole line: one line, the font shrinks a little when it must (wraps only below 13px)
function qFitTask(){ const t=$('.quiz .qtask'); if(!t) return; t.style.fontSize=''; t.style.whiteSpace='nowrap'; requestAnimationFrame(()=>{ if(!t.isConnected) return; let fs=parseFloat(getComputedStyle(t).fontSize); for(let k=0;k<20&&t.scrollWidth>t.clientWidth+1&&fs>13;k++){ fs--; t.style.fontSize=fs+'px'; } if(t.scrollWidth>t.clientWidth+1) t.style.whiteSpace=''; }); setTimeout(()=>{ qFitAsk(); const c=$$('.quiz .qch').find(e=>e.getClientRects().length&&!e.disabled); if(c) showHint(c.parentElement&&$$('.qch',c.parentElement).length>1?c.parentElement:c,(c.closest('.qmdrag')?(isAr()?'اسحب الكارت لمكانه!':'Drag the card to its place!'):null),1200,(c.closest('.qmdrag')?'drag:':'choose:')+((qz.list[qz.i]&&qz.list[qz.i].set&&qz.list[qz.i].set.type)||''),true); else { const w=$$('.quiz .ws .lt.hid.cur').find(e=>e.getClientRects().length); if(w&&!document.body.classList.contains('kb-open')) showHint(w,null,1200,'write:'+((qz.list[qz.i]&&qz.list[qz.i].set&&qz.list[qz.i].set.type)||'')); } },30); }
// the question line under the header (Ahmed 2026-12-03): ONE line with its speaker right after it; a long question shrinks a little (down to 75%) and
// only wraps when it still cannot fit. One rule for every question type.
// the speaker never stands alone on a line: it is glued to the last word before it (and that word's pen)
function qGlueSay(a){ const sp=a.querySelector(':scope > :is(.alsp,.qsay)'); if(!sp||sp.parentElement.classList.contains('qglue')) return;
  const keep=[]; let n=sp.previousSibling;
  while(n){ const prev=n.previousSibling; if(n.nodeType===3&&!n.textContent.trim()){ n=prev; continue; }
    if(n.nodeType===3){ const t=n.textContent, i=t.search(/\S+\s*$/); if(i>0){ n.splitText(i); keep.unshift(n.nextSibling); } else keep.unshift(n); break; }
    keep.unshift(n); if(n.nodeType===1&&!n.matches('.wpn,.alsp,.qsay')) break; n=prev; }
  if(!keep.length) return; const g=document.createElement('span'); g.className='qglue'; g.style.whiteSpace='nowrap'; keep[0].before(g); keep.forEach(x=>g.append(x)); g.append(' ',sp); }
function qFitAsk(){ qFitAsk1(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(qFitAsk1); clearTimeout(qFitAsk.t2); qFitAsk.t2=setTimeout(qFitAsk1,450); }   // the question line is fitted now AND again once the fonts and the translation line are in place (a first fit on fallback-font widths left the last word + pen 5px outside the box: 2026-12-10)
function qFitAsk1(){ $$('.quiz :is(.alask,.altx,.qask)').forEach(qGlueSay); $$('.quiz :is(.alask,.qask)').forEach(a=>{ if(!a.isConnected||!a.getClientRects().length) return; a.style.fontSize=''; a.style.whiteSpace='nowrap';
  a.style.maxWidth='100%'; a.style.minWidth='0'; a.style.overflow='hidden'; const over=()=>a.scrollWidth>a.clientWidth+1;
  const f0=parseFloat(getComputedStyle(a).fontSize); let fs=f0; for(let k=0;k<30&&over()&&fs>f0*.75;k++){ fs-=.5; a.style.fontSize=fs+'px'; } if(fs<f0&&!over()){ fs-=1; a.style.fontSize=fs+'px'; }   // a small safety step: the last letters were cut by a few px
  a.style.overflow=''; if(over()){ a.style.whiteSpace=''; a.style.fontSize=''; } }); }
addEventListener('resize',()=>{ clearTimeout(qFitAsk.t); qFitAsk.t=setTimeout(qFitAsk,200); });
function qHelpHost(b){ const r=$('#lmeta .lm-r'); if(r) r.append(b); const g=$('#lmeta .qhelpb'); if(g) g.hidden=true; }
function qHelpShow(){ const b=$('#lmeta .qhelpb'); if(!b) return; b.hidden=!qHelpEls().length; lnavFit(); }
function qHelp(){ if(qz.busy) return; const L=qHelpEls(); if(!L.length) return; hideHint(); blip(660,.05);
  const pk=QM[qz.list[qz.i].set.type].peek; if(pk){ pk(qz.list[qz.i],$('.quiz')); return; }   // write types: the letter now due shows light and see-through for a moment (same as the Words tab)
  L.forEach(e=>{ const f=e.classList.contains('qxc')?$('span',e):null; e.classList.remove('qhl'); void e.offsetWidth; e.classList.add('qhl'); if(f) f.classList.add('qhl-t'); setTimeout(()=>{ e.classList.remove('qhl'); if(f) f.classList.remove('qhl-t'); },2000); }); }

/* a very wide picture can come with a TALL copy (the same things in 2 rows: item picsTall, tools/pics/trim.py --stack).
   The one that shows the things BIGGER in the picture box is used: wide on a short phone box, tall on a tablet (Marwa 2026-11-04) */
function qPicFit(im,tall){ if(!tall) return; const wide=im.src, d={}, t=new Image();
  const pick=()=>{ const f=im.parentElement; if(!im.isConnected){ removeEventListener('resize',pick); return; }
    if(!d.w&&im.naturalWidth&&im.src===wide) d.w=[im.naturalWidth,im.naturalHeight]; if(!f||!d.w||!t.naturalWidth) return;
    const W=f.clientWidth, H=f.clientHeight, sc=(w,h)=>Math.min(W/w,H/h), want=sc(t.naturalWidth,t.naturalHeight)>sc(...d.w)*1.08?t.src:wide;
    if(im.src!==want) im.src=want; };
  im.addEventListener('load',pick); t.onload=pick; t.src=tall; addEventListener('resize',pick); }
;
/* ===== js/puzzle.js ===== */
/* PUZZLE BOARD — the ONE merge-the-pieces engine (Easy Study's puzzle question and Easy Words' practice puzzle both use it; only the data and the hooks differ).
   A word frame with faint empty pieces on top, the loose pieces lie scattered below. The child drags each piece to ITS place (it snaps; a wrong place goes back),
   tapping a piece says it. When all are placed the pieces disappear, the whole word shows in the frame (written joined) and is said as ONE clip.
   puzzleBoard(box, o): o = {pieces:[text, FIRST piece = the first read], word, rtl (default true: first piece rightmost), say(i) -> promise (a piece's sound),
   whole() -> promise (the whole word's sound), alive() -> false when the question is gone, done() (everything finished, e.g. the star)} */
const PZ_COL=[['#8CCB3C','#5E9A1E'],['#F27CA8','#C4467A']];
function puzzlePieceSvg(i,n,ghost,rtl){ const c=PZ_COL[i%2], knob=i<n-1, sock=i>0;   // the knob goes toward the NEXT piece, the socket takes the previous piece's knob; a left-to-right word mirrors the shape
  const d='M0,0 H100 V'+(sock?'35 a15,15 0 0,0 0,30 V':'')+'100 H0 V'+(knob?'65 a15,15 0 1,1 0,-30 V':'')+'0 Z';
  return `<svg viewBox="0 0 100 100" style="overflow:visible${rtl?'':';transform:scaleX(-1)'}" aria-hidden="true"><path d="${d}" fill="${ghost?'rgba(255,255,255,.16)':c[0]}" stroke="${ghost?'rgba(255,255,255,.7)':c[1]}" stroke-width="${ghost?3:4}" ${ghost?'stroke-dasharray="7 6"':''} stroke-linejoin="round"/></svg>`; }
function puzzleBoard(box,o){
  const rtl=o.rtl!==false, n=o.pieces.length, bd=el('div','qxpb'), slot=el('div','qxpslot'); bd.dataset.noswipe=1; bd.dir=rtl?'rtl':'ltr'; bd.style.direction='ltr'; box.append(bd); bd.append(slot);
  const ghosts=o.pieces.map((t,i)=>{ const g=el('div','qxpg',puzzlePieceSvg(i,n,1,rtl)); slot.append(g); return g; });
  const wordEl=el('b','qxpword',o.word); wordEl.style.direction=rtl?'rtl':'ltr'; slot.append(wordEl);
  const P=o.pieces.map((t,i)=>{ const e=el('div','qxpp'+(rtl?'':' ltr'),puzzlePieceSvg(i,n,0,rtl)+`<b>${t}</b>`); e.style.setProperty('--fs',Math.min(.5,1.6/Math.max(1,t.replace(/[\u064B-\u065F\u0670]/g,'').length)).toFixed(3)); bd.append(e); return {e,i,x:0,y:0,tx:0,ty:0,in:false}; });
  let pw=0,done=false; const put=p=>{ p.e.style.transform=`translate(${p.x}px,${p.y}px)`; };
  const layout=()=>{ const W=bd.clientWidth,H=bd.clientHeight; if(!W||!H||done) return; pw=Math.max(40,Math.min(W/(n+.5),H*.38,170)); bd.style.setProperty('--pw',pw+'px');
    const sw=n*pw, sh=pw, sl=(W-sw)/2, st=H*.03; Object.assign(slot.style,{left:sl+'px',top:st+'px',width:sw+'px',height:sh+'px'});
    P.forEach(p=>{ p.tx=sl+(rtl?n-1-p.i:p.i)*pw; p.ty=st; const g=ghosts[p.i]; g.style.cssText=`left:${p.tx-sl}px;top:${p.ty-st}px;width:${pw}px;height:${pw}px`; });
    const order=P.map((_,i)=>i).sort((a,b)=>((a*7+3)%5)-((b*7+3)%5)); if(n>1&&order.every((v,i)=>v===i)) order.reverse();
    const y0=st+sh+pw*.35, y1=Math.max(y0,H-pw*1.1);
    P.forEach(p=>{ const k=order.indexOf(p.i); if(p.in){ p.x=p.tx; p.y=p.ty; } else { p.x=(W-pw*1.2)*(n>1?k/(n-1):.5)+pw*.1; p.y=y0+(y1-y0)*(k%2?.9:.15); } put(p); }); };
  const fitWord=()=>{ const W=bd.clientWidth; if(!W) return; Object.assign(slot.style,{left:'0px',width:W+'px'}); wordEl.style.fontSize=''; const need=wordEl.scrollWidth+4, room=W*.94;   // a long word: the slot takes the whole board width and the word shrinks only as much as it must, so nothing is clipped at its end
    if(need>room){ const fs=parseFloat(getComputedStyle(wordEl).fontSize); wordEl.style.fontSize=Math.max(14,fs*room/need)+'px'; } };
  const say=i=>o.say?o.say(i):Promise.resolve();
  async function finish(last){ if(done) return; done=true; try{ await Promise.race([Promise.resolve(last),new Promise(r=>setTimeout(r,2500))]); }catch(e){}   // the last piece's sound ends first, then the WHOLE word is said as one clip
    if(!o.alive()) return; P.forEach(p=>p.e.classList.add('gone')); slot.classList.add('got'); fitWord(); await new Promise(r=>setTimeout(r,400)); if(!o.alive()) return; try{ await (o.whole&&o.whole()); }catch(e){} if(!o.alive()) return; if(o.done) o.done(); }
  P.forEach(p=>{ let sx,sy,x0,y0,moved=false,on=false;
    p.e.addEventListener('pointerdown',ev=>{ if(done) return; ev.preventDefault(); ev.stopPropagation(); p.e.setPointerCapture(ev.pointerId); sx=ev.clientX; sy=ev.clientY; x0=p.x; y0=p.y; moved=false; on=!p.in; if(on) p.e.classList.add('drag'); });
    p.e.addEventListener('pointermove',ev=>{ if(!on) return; const dx=ev.clientX-sx,dy=ev.clientY-sy; if(!moved&&Math.hypot(dx,dy)<6) return; moved=true; p.x=Math.min(Math.max(0,x0+dx),bd.clientWidth-pw); p.y=Math.min(Math.max(0,y0+dy),bd.clientHeight-pw); put(p); });
    const up=ev=>{ ev.stopPropagation(); p.e.classList.remove('drag'); if(!moved){ if(!done) say(p.i); on=false; return; } if(!on) return; on=false;
      if(Math.hypot(p.x-p.tx,p.y-p.ty)<pw*.85){ p.in=true; p.x=p.tx; p.y=p.ty; p.e.classList.add('in'); put(p); const sp=say(p.i); if(P.every(z=>z.in)) finish(sp); } else if(o.wrong) o.wrong(p.e); };
    p.e.addEventListener('pointerup',up); p.e.addEventListener('pointercancel',up); });
  box._after=()=>layout(); requestAnimationFrame(layout); new ResizeObserver(layout).observe(bd);
  return {board:bd,slot,pieces:P};
}
;
/* ===== js/letter.js ===== */
/* LETTER lesson tab (lesson.json "type": "letter", "pages": 2) — ONLY these two pages (no syllable merging here), with the page arrows:
   1 where the letter sits in a word (start / middle / end joined / end alone), 2 its sound with each haraka.
   lesson.json "letter": { ch, name, nameAudio, pic, tasks[2], forms:[{label,t,pos}], sounds:[{label,t,har,audio,pic}] }
   pos = start|mid|end-joined|end-alone, har = fatha|damma|kasra|sukoon (spoken names in data/arabic/shared/, the same for every letter).
   Tapping a card says: the letter's name + the place ("ألف في أول الكلمة"), or the letter's name + the haraka + its sound ("ألف فتحة آ").
   A page is done when every card was heard (both pages = the lesson star). Reuses the reading pager (readPager) and the book-page tag. */
function fixLetterPaths(Lt,R){
  Lt.pic=R(Lt.pic); Lt.nameAudio=R(Lt.nameAudio);
  // spoken: the letter's name, then the haraka's name, then the letter with that haraka (Marwa 2026-11-08); forms: name + place. Cards run from the RIGHT: fatha, damma, kasra, sukoon / start, mid, end-joined, end-alone
  const HO=['fatha','damma','kasra','sukoon'], PO=['start','mid','end-joined','end-alone'];
  (Lt.sounds||[]).forEach(s=>{ s.audio=R(s.audio); s.pic=R(s.pic); s.say=s.har?[Lt.nameAudio,R('../shared/k-h-'+s.har+'.mp3'),s.audio]:[s.audio]; });
  (Lt.forms||[]).forEach(f=>{ f.say=f.pos?[Lt.nameAudio,R('../shared/k-p-'+f.pos+'.mp3')]:[Lt.nameAudio]; });
  if((Lt.sounds||[]).every(s=>s.har)) Lt.sounds.sort((a,b)=>HO.indexOf(a.har)-HO.indexOf(b.har));
  if((Lt.forms||[]).length&&Lt.forms.every(f=>f.pos)) Lt.forms.sort((a,b)=>PO.indexOf(a.pos)-PO.indexOf(b.pos));
  if(Lt.chant){ Lt.chant.pic=R(Lt.chant.pic); Lt.chant.lines.forEach(l=>l.audio=R(l.audio)); }
}
const lt={run:0,heard:{}};
const lOff=()=>LESSON.letter&&LESSON.letter.chant?1:0;   // with a chant the FIRST page is "نشيد الحرف" (showChant); the two letter pages follow
const lHeard=()=>lt.heard[LESSON.id]=lt.heard[LESSON.id]||{};
const lCount=p=>{ const Lt=LESSON.letter; return p===1?Lt.forms.length:Lt.sounds.length; };
function lMark(p,k,card){
  const h=lHeard(); h[p+':'+k]=1; if(card) card.classList.add('heard');
  let n=0,all=0; for(let q=1;q<=2;q++){ all+=lCount(q); for(let i=0;i<lCount(q);i++) if(h[q+':'+i]) n++; }
  carFrac(n/all);
  if([...Array(lCount(p)).keys()].every(i=>h[p+':'+i])){ rd.done[p]=1; if(Object.keys(rd.done).length>=nPages()) award(LESSON.id,'read'); }
}
// url = one file or a list said one after the other
const lPlay=async(url,btn)=>{ vStop(); const run=++lt.run, vr=vs.run; if(btn){ btn.classList.add('on'); }   // vr: any other stop of the sound (another tab, the map) ends the list too
  for(const u of [].concat(url||[])){ if(run!==lt.run||vr!==vs.run) break; try{ await playFile(u); }catch(e){} if(run===lt.run&&vr===vs.run&&u!==[].concat(url).slice(-1)[0]) await new Promise(r=>setTimeout(r,120)); }
  if(btn) btn.classList.remove('on'); };   // (a card whose sound was cut by another card or a tab must not stay lit)
function showLetter(){
  const Lt=LESSON.letter, pg=rd.page-lOff(), h=lHeard();
  if(pg<1) return showChant();
  stage.innerHTML=''; rd.words=[]; rd.lineEls=[]; rd.spotEls=[]; lt.run++;
  const scene=el('div','scene pics letter p'+pg), grid=el('div','lgrid p'+pg); grid.dir='rtl';
  scene.append(el('p','task',STAR(true)+Lt.tasks[pg-1]),grid);
  const card=(cls,k,html,fn)=>{ const b=el('button','lcard '+cls+(h[pg+':'+k]?' heard':''),html+`<span class="lst">${STAR(true)}</span>`); b.addEventListener('click',()=>{ rd.slideAuto=false; fn(b); }); b._play=()=>fn(b); grid.append(b); return b; };
  if(pg===1){
    const say=el('button','lspk',SAY_LN); say.setAttribute('aria-label','Listen'); say.onclick=()=>lPlay(Lt.nameAudio,say);
    grid.append(el('div','lhead',`<img src="${Lt.pic}" alt="">`)); $('.lhead',grid).append(say,el('b','lbig',Lt.ch)); $('.lhead',grid).style.direction='ltr';
    Lt.forms.forEach((f,k)=>card('form',k,`<span class="lglyph">${f.t}</span>${f.label?`<span class="llab">${f.label}</span>`:''}`,async b=>{ lMark(1,k,b); await lPlay(f.say,b); }));
  } else {
    Lt.sounds.forEach((s,k)=>card('snd',k,`<img src="${s.pic}" alt="">${s.t?`<span class="lglyph">${s.t}</span>`:''}<span class="llab">${s.label}</span>`,async b=>{ lMark(2,k,b); await lPlay(s.say,b); }));
  }
  readPager(scene); stage.append(scene);
  lRail(false);
  if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.read,1400,'read');
  letterAuto();   // every page plays by itself, card after card (Ahmed 2026-11-13)
}
// automatic start of a page: only if nothing else started meanwhile (a tap, another page, the map): lt.run / rd.autoGen say so
function letterAuto(fn){ const r=lt.run, g=rd.autoGen=(rd.autoGen||0)+1, id=LESSON.id, pg=rd.page; fn=fn||lAll;
  whenSound(()=>setTimeout(()=>{ if(!LESSON||LESSON.id!==id||tab!=='read'||rd.page!==pg||lt.run!==r||rd.autoGen!==g||$('#lesson').hidden) return; fn(); },500)); }
// the rail button: every card of the page in turn
function lRail(on){ if(tab!=='read'||!$('.lgrid')) return; listenRail({on,play:()=>{ rd.slideAuto=true; lAll(); },again:()=>{ rd.slideAuto=true; lAll(); },
  stop:()=>{ lt.all=(lt.all||0)+1; rd.slideAuto=false; vStop(); lt.run++; $$('.lgrid .lcard.on').forEach(c=>c.classList.remove('on')); lRail(false); }}); }
async function lAll(){ const g=lt.all=(lt.all||0)+1; lRail(true); let nx=false; try{ nx=await lAll0(); } finally{ if(g===lt.all) lRail(false); } if(nx&&g===lt.all) readGo(1,true); }
async function lAll0(){ const cards=$$('.lgrid .lcard'); vStop(); let run=++lt.run, vr=vs.run; const dead=()=>run!==lt.run||vr!==vs.run||tab!=='read';
  for(const c of cards){ if(dead()) return; const r0=lt.run, v0=vs.run; await c._play(); if(lt.run===r0+1&&vs.run===v0+1){ run=lt.run; vr=vs.run; } if(dead()) return;   /* a card's own play = lPlay: it starts with vStop() and lt.run++ (exactly +1 each): take those over, or the list stopped after the first card; any other change (a tap, a tab) still stops it (Ahmed 2026-11-13) */ await nap(450); if(dead()) return; }   // card by card: each one to its END (places of the letter / harakat), then a short pause
  return !dead()&&rd.slideAuto!==false&&rd.page<nPages(); }   // the Listen button reads the whole lesson: on to the next page, which reads by itself

/* CHANT page (lesson.json letter.chant = {pic, task, lines:[{t, audio}]}): the book's picture + the chant lines written big; the rail = the listening controls
   (Read / Stop (pause) / Continue, Restart, Slow / Normal). The audio is the library's recording of each line (an empty requested slot stays silent: the lines still light one by one). */
const ch={i:0,slow:false,on:false};
const chBuf=async url=>{ await ensureCtx(); let b=await libBuffer(url,player.ctx).catch(()=>null);
  if(!b){ if(!vs.files[url]) vs.files[url]=fetch(url).then(r=>{ if(!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(x=>decodeSnd(player.ctx,x)).catch(()=>{ delete vs.files[url]; return null; }); b=await vs.files[url]; }
  return b; };
// the words of a chant line light one by one (the recording has no word times: spread over its length by letters) - the WORD itself, transparent background, never a box round the line (Marwa 2026-11-06, all reading in the app)
ch.T=[];
function chWordsStop(){ ch.T.forEach(clearTimeout); ch.T=[]; $$('.lchant .w.reading').forEach(x=>x.classList.remove('reading')); }
function chWords(i,dur){ const ws=$$('.lchant .cl')[i]; if(!ws) return; const w=$$('.w',ws), tot=w.reduce((a,x)=>a+x.textContent.length,0)||1; let acc=0;
  w.forEach(x=>{ const at=acc/tot*dur*1000; acc+=x.textContent.length; ch.T.push(setTimeout(()=>{ $$('.lchant .w.reading').forEach(y=>y.classList.remove('reading')); x.classList.add('reading'); },at)); }); }
const chSay=async(url,i)=>{ const b=await chBuf(url); if(!b){ chWords(i,2.6); await nap(2600); return; }
  return new Promise(res=>{ const s=player.ctx.createBufferSource(); s.buffer=b; s.playbackRate.value=ch.slow?.75:1; s.connect(player.ctx.destination); vs.src=s; s.onended=()=>{ if(vs.src===s) vs.src=null; res(); }; chWords(i,b.duration/(ch.slow?.75:1)); s.start(0); }); };
function chLit(i){ chWordsStop(); $$('.lchant .cl').forEach((e,k)=>e.classList.toggle('now',k===i)); }
async function chRun(from){ const Lt=LESSON.letter.chant; vStop(); lt.run++; const run=lt.run, vr=vs.run; ch.on=true; chRail();
  const dead=()=>run!==lt.run||vr!==vs.run||tab!=='read';
  for(let i=from;i<Lt.lines.length;i++){ ch.i=i; chLit(i); try{ await chSay(Lt.lines[i].audio,i); }catch(e){} if(dead()) return; if(i<Lt.lines.length-1) await nap(350); if(dead()) return; }
  ch.on=false; ch.i=0; chLit(-1); chRail(); rd.done[1]=1; if(Object.keys(rd.done).length>=nPages()) award(LESSON.id,'read'); carFrac(1);
  await nap(900); if(!dead()&&rd.slideAuto!==false&&rd.page<nPages()) readGo(1,true); }   // then the next page (places of the letter) reads by itself
function chPause(){ rd.slideAuto=false; vStop(); lt.run++; ch.on=false; chWordsStop(); chRail(); }
function chRail(){ if(tab!=='read'||!$('.lchant')) return; const res=!ch.on&&ch.i>0;
  listenRail({on:ch.on,label:res?'Continue':'Read',play:()=>{ rd.slideAuto=true; chRun(ch.i); },stop:chPause,again:()=>{ rd.slideAuto=true; chRun(0); },
    extra:[{kind:'speed',icon:ch.slow?'slow':'fast',label:tr(ch.slow?'Slow':'Normal'),click:()=>{ ch.slow=!ch.slow; if(ch.on) chRun(ch.i); else chRail(); }}]}); }
function showChant(){
  const C=LESSON.letter.chant; stage.innerHTML=''; lt.run++; ch.on=false; ch.i=0;
  const scene=el('div','scene pics letter chantp'), body=el('div','lchant');
  scene.append(el('p','task',STAR(true)+(C.task||'نشيد الحرف')),body);
  body.append(el('div','cpic fit-media',`<img src="${C.pic}" alt="">`)); const tx=el('div','ctx'); body.append(tx);
  C.lines.forEach((l,i)=>{ const b=el('button','cl txt'); String(l.t).split(/\s+/).filter(Boolean).forEach((w,k,a)=>{ b.append(el('span','w',w)); if(k<a.length-1) b.append(' '); }); b.addEventListener('click',()=>{ rd.slideAuto=false; chRun(i); }); tx.append(b); });
  readPager(scene); stage.append(scene); carFrac(0); chRail(); letterAuto(()=>chRun(0));   // the nasheed of the letter plays by itself
  if(typeof bookTag==='function') bookTag(); showHint($('#rail .dash.go .rb'),LESSON.hints&&LESSON.hints.chant||LESSON.hints&&LESSON.hints.read,1400,'read');
}
;
/* ===== js/quiz-letters.js ===== */
/* QUESTIONS tab — the "box" models (QM[type].sheet='box', drawn by qxGo below inside the sheet of quiz.js: task line, stars, speaker) and the letter models.
   position = a picture and one empty circle per letter of its word (right to left): tap the circle where the letter is. item: {word, pic, audio, at: index of the letter}
   vowel    = a picture, its word with the letter missing, and the letter with each haraka: tap the right one. set: "choices":["أَ","أُ","إِ","أْ"]; item: {word, pic, audio, answer: the letter with its haraka, at?: the letter's place (default 0 = the first)}
   write    = the child types a word on the keyboard, each right letter fills in its place with its marks (the speaker says it, the bulb shows the next letter).
              item: {word, audio, pic?, chips?: syllables shown above (book: merge the syllables)}; set "sentence": true for a sentence
   mad      = a picture, the word big as letter tiles, two places (set "labels": [mad letter, elongated letter]): drag (or tap) the mad letter into the first place, the letter that is elongated into the second. item: {word, pic, audio, mad: index of the mad letter, mm: index of the elongated letter}
   arrange  = the letters of the word (with their marks) scrambled as tiles; drag them (or tap) in the right order to the word's blanks; the word is written joined as it fills. item: {word, pic, audio} */
// write: set "faint":true = the book's "write like the example": the text to copy shows faintly and the child types it over it
// every box model: QM[type].draw(box,q,s,run) builds its part; the sheet adds the listen icon beside the thing that is read and reads it, unless the model reads itself (own) or the question is quiet (q.hush)
// a box with more than its room holds (a tall picture + the writing places + the bulb on a phone): the space between its parts gets smaller first, so nothing is cut at the bottom
function qxFit(box){ if(!box.isConnected) return; box.style.gap=''; const cs=getComputedStyle(box); if(cs.flexDirection!=='column') return;
  const kids=[...box.children].filter(e=>e.offsetParent!==null&&getComputedStyle(e).position!=='absolute'); if(kids.length<2) return;
  const used=kids.reduce((a,e)=>{ const st=getComputedStyle(e); return a+e.getBoundingClientRect().height+parseFloat(st.marginTop)+parseFloat(st.marginBottom); },0), g=parseFloat(cs.rowGap)||0, free=box.clientHeight-used;
  if(free<g*(kids.length-1)) box.style.gap=Math.max(4,Math.floor(free/(kids.length-1)))+'px'; }
function qxGo(w,q,i,run){
  const s=q.set, play=$('.qplay',w), ans=$('.qans',w); if(kbTyping()) kbKeep(); play.innerHTML=''; ans.innerHTML=''; $('.qword b',w).innerHTML='';
  const box=el('div','qx qx-'+s.type+(s.sentence?' sent':'')); play.append(box);
  const m=QM[s.type], quiet=()=>q.together||q.hush||m.own||m.quiet; { const qw=$('.qword',w); if(qw) qw.hidden=!!m.noword; const ts=$('.qtsay',w); if(ts) ts.hidden=!!m.notsay; }
  let sp=null; if(!quiet()&&(q.audio||q.word)){ sp=el('button','qsay qxsay',SAY_LN); sp.setAttribute('aria-label','Listen'); sp.onclick=()=>s.type==='qa'?qxQAPlay(q,qz.run):qSay(); }
  if(q.pic) box.append(el('div','qxpic',`<img src="${q.pic}" alt="">`));
  (q.together?qxQAAll:m.draw)(box,q,s,run);
  // the listen icon sits right beside the thing that is read (the word / sentence); with no word (circles, a picture) it sits on the picture's corner
  if(sp&&!q.hush){ const tg=$('.qxline',box)||$('.qxw',box)||$('.qxqa',box)||$('.qxcircles',box);
    if(tg){ const row=el('div','qxrow'); tg.before(row); row.append(sp,tg); } else { const pc=$('.qxpic',box); (pc||box).append(sp); sp.classList.add('onpic'); } }
  { const wi=$('#qxin'); if(wi&&s.type==='write') wi.focus({preventScroll:true}); else if(!(wi&&document.activeElement===wi)) kbDrop(); }   // moving the line into the speaker row dropped the focus: the keyboard opens with the question
  if(!m.own){ requestAnimationFrame(()=>qxFit(box)); $$('img',box).forEach(im=>{ if(!im.complete) im.addEventListener('load',()=>qxFit(box),{once:true}); }); }
  qLayout(); carFrac(i/qz.list.length);
  setTimeout(async()=>{ if(run!==qz.run||!inQ()) return; if(qNewEx()) await qTask(); if(run===qz.run&&inQ()&&box._after) await box._after(); if(run===qz.run&&inQ()&&!quiet()&&qAuto(q)&&!(qNewEx()&&qHdrOnly(q))) s.type==='qa'?qxQAPlay(q,run):qSay(); },350);
}
const qxBad=b=>qBad(b);
// a right answer: celebrate, say the word, on to the next
// the answer sentence is said to its END before the next question comes (Marwa: it was cut off), then a short pause
async function qxWin(target,q,ms=1500,teach){ if(qz.busy) return; qz.busy=true; const run=qz.run; vStop(); q.solved=true; celebrate(target);
  const t0=Date.now(); await Promise.race([Promise.resolve(qSay()).catch(()=>{}),new Promise(r=>setTimeout(r,15000))]);
  return qAdvance(run,Math.max(900,ms-(Date.now()-t0)),teach); }
function qxLetters(word){ return glyphs(word); }
// a letter tile of a JOINED word (mad / split): a zero-width joiner on each side where it joins its neighbour keeps the shape AND stops lam+alef (لا لأ لإ لآ) from fusing into ONE glyph (the 2nd letter was an empty, undraggable tile: Ahmed 2026-12-18, item 21); same rule as wsFill
const qxJz=(gs,i)=>{ const NOJ='ءآأإاةدذرزوؤ', j=(a,b)=>{ if(!a||!b||a===' '||b===' ') return false; const x=arBase(a); return !!x&&!NOJ.includes(x[0])&&!!arBase(b); }; return /[\u0600-\u06FF]/.test(gs[i])?(j(gs[i-1],gs[i])?'\u200d':'')+gs[i]+(j(gs[i],gs[i+1])?'\u200d':''):gs[i]; };

function qxPosition(box,q,s,run){
  const gs=qxLetters(q.word), row=el('div','qxcircles'); row.style.setProperty('--n',gs.length);   // the circles share the width, so a long word stays inside the screen
  gs.forEach((g,k)=>{ const b=el('button','qxc',`<span>${g}</span>`); b.setAttribute('aria-label','Letter '+(k+1)); b.addEventListener('click',()=>{ if(qz.busy) return;
    if(k!==q.at&&!(q.also||[]).includes(k)) return qxBad(b);   // "also": other places of the same letter that are right too (مُثَلَّث: the ث in the middle and at the end, Marwa 2026-11-05)
    $$('.qxc',row).forEach(x=>x.classList.add('show')); b.classList.add('right'); qxWin(b,q); }); row.append(b); });
  box.append(row);
}
// a right answer says the letter's sound with its haraka, then the haraka's name (Ahmed 2026-11-13); then the word as before
const QX_HAR={'َ':['64e','fatha'],'ُ':['64f','damma'],'ِ':['650','kasra'],'ْ':['652','sukoon']};
async function qxVowelSay(c,run){ const g=[...String(c||'')], h=g.length===2&&QX_HAR[g[1]]; if(!h) return;
  qz.busy=true; try{ await qSound(R_Q('../../syl-ar/'+g[0].codePointAt(0).toString(16)+'-'+h[0]+'.mp3'),''); if(run!==qz.run) return; await nap(200); if(run!==qz.run) return; await qSound(R_Q('../shared/k-h-'+h[1]+'.mp3'),''); } catch(e){} finally{ if(run===qz.run) qz.busy=false; } }
function qxVowel(box,q,s,run){
  const at=q.at||0, wd=wsFill(el('b','qxw'),q.word,{hide:[at]}), gap=$('.lt.hid',wd); gap.classList.add('cur'); box.append(wd);   // THE word component (js/wordslots.js)
  const row=el('div','qxchoices');
  (q.choices||s.choices).forEach(c=>{ const b=qChBtn(c);   // THE choice button (quiz.js qChBtn)
    b.addEventListener('click',()=>{ if(qz.busy) return; if(c!==q.answer){ wsBad(gap); return qxBad(b); }
      b.classList.add('on'); gap.classList.remove('bad','hid','cur'); gap.classList.add('got');
      qxVowelSay(c,run).then(()=>{ if(run===qz.run&&inQ()) qxWin(b,q); }); }); row.append(b); });
  box.append(row);
}
// one row that must NEVER break into two lines (word analysis): the font shrinks until the whole row fits its box (Ahmed 2026-12-18)
function qxOneLine(e,box){ const fit=()=>{ if(!e.isConnected||!box.clientWidth) return; e.style.fontSize=''; e.style.width='max-content'; e.style.maxWidth='none'; const lim=Math.min(box.clientWidth*.86,40*16); let fs=parseFloat(getComputedStyle(e).fontSize); for(let k=0;k<60&&e.offsetWidth>lim&&fs>9;k++){ fs-=1; e.style.fontSize=fs+'px'; } };
  new ResizeObserver(()=>{ clearTimeout(e._f); e._f=setTimeout(fit,30); }).observe(box); requestAnimationFrame(fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit); }
// the word (or sentence) as hidden letters with their places underlined; spaces are not letters
function qxWordEl(word,chips,faint,ltr,gaps){ const gs=glyphs(word);   // THE word component (js/wordslots.js); ltr: an English word inside any subject
  const cnt=(chips||[]).map(c=>glyphs(c).length), ok=cnt.length>1&&cnt.reduce((a,c)=>a+c,0)===gs.length;   // grouped per syllable when the chips match the word
  let k=0; const parts=ok?cnt.map(n=>gs.slice(k,k+=n).join('')):null;
  return wsFill(el('b','qxw'),word,{hide:gaps||true,faint,parts,ltr}); }
// Help: the next syllable (or letter) shows faintly for a moment, then is hidden again: the child writes it
function qxPeek(wd){ const n=qxNext(wd); if(!n) return; const sg=n.closest('.wsg'); wsPeek(sg?$$('.lt.hid',sg):[n]); }
function qxNext(wd){ return $('.lt.hid',wd); }
function qxReveal(wd){ const n=qxNext(wd); if(!n) return false; n.classList.remove('hid'); n.classList.add('got'); return true; }
const qxDone=wd=>!qxNext(wd);
function qxWrite(box,q,s,run,text,onDone){   // text: what to type (default the question's word); onDone: called instead of the win (math: number, then its word)
  text=text||q.word; $$('.qxhelp',box).forEach(x=>x.remove());
  if(q.chips&&text===q.word){ const c=el('div','qxchips'); c.innerHTML=q.chips.map(t=>`<i>${t}</i>`).join('<u>/</u>'); box.append(c); }
  const wd=qxWordEl(text,text===q.word?q.chips:null,s.faint,s.lang==='en'||/^[\x00-\x7f]+$/.test(text),text===q.word&&q.gaps&&q.gaps.length?q.gaps:null), help=helpBtn('qxhelp');
  const line=el('div','qxline'); line.append(wd); const duo=$('.qxduo',box); (duo||box).append(line); qHelpHost(help);   // duo: number and its word side by side
  let inp=$('#qxin');
  { const need=/^\d+$/.test(String(text))?'numeric':'text';   // number place -> number pad, word place -> letters, automatically (Ahmed 2026-12-04): a phone keeps the old keyboard while the SAME box stays focused, so a changed kind gets a NEW box that takes the focus in the same moment (the keyboard stays open and switches)
    if(inp&&inp.getAttribute('inputmode')&&inp.getAttribute('inputmode')!==need){ const old=inp, nw=el('input','qin'); Object.assign(nw,{type:'text',id:'qxin_new',autocomplete:'off',spellcheck:false}); ['autocorrect','autocapitalize'].forEach(a=>nw.setAttribute(a,'off')); nw.setAttribute('enterkeyhint','done'); nw.setAttribute('aria-label','Type the word');
      const hadFocus=document.activeElement===old; wsInput(nw,text,/^\d+$/.test(text)?'en':(s.lang||null)); old.parentNode.insertBefore(nw,old); old.id='qxin_old'; old.oninput=null; nw.id='qxin'; inp=nw;
      /* iPhone: a typing box that is REMOVED keeps its old keyboard kind. So the old box stays in the page (not removed, not blurred by us) while the new box takes the focus in the same gesture; the old one is dropped a moment later, when it no longer has the focus (Ahmed 2026-12-10: digits then letters without leaving the field) */
      if(hadFocus||document.body.classList.contains('kb-open')){ nw.focus({preventScroll:true}); requestAnimationFrame(()=>{ if(document.activeElement!==nw&&document.body.contains(nw)) nw.focus({preventScroll:true}); }); }
      setTimeout(()=>{ if(old.parentNode&&document.activeElement!==old) old.remove(); },700); } }
  if(!inp){ inp=el('input','qin'); Object.assign(inp,{type:'text',id:'qxin',autocomplete:'off',spellcheck:false,lang:s.lang||'ar'}); ['autocorrect','autocapitalize'].forEach(a=>inp.setAttribute(a,'off')); inp.setAttribute('enterkeyhint','done'); inp.setAttribute('aria-label','Type the word'); }
  line.append(inp); wsInput(inp,text,/^\d+$/.test(text)?'en':(s.lang||null));   // keyboard language from the word (js/wordslots.js)
  const cur=()=>{ $$('.lt',wd).forEach(x=>x.classList.remove('cur')); const n=qxNext(wd); if(n) n.classList.add('cur'); }; cur();
  const type=ch=>{ if(qz.busy||qz.list[qz.i]!==q||!ch||/\s/.test(ch)) return; const n=qxNext(wd); if(!n) return;
    if(sameLetter(ch,window.arDigitsBack?arDigitsBack(n.textContent):n.textContent)){ qxReveal(wd); blip(560+$$('.lt.got',wd).length*40,.05); cur(); if(qxDone(wd)){ if(onDone) onDone(wd); else qxWin(wd,q,1700); } }
    else { wsBad(n); qxBad(line); } };
  qxWrite.type=type;   // a key pressed anywhere on the page types too (no click into the box first)
  inp.oninput=()=>{ const ch=inp.value.replace(/\s/g,'').slice(-1); inp.value=''; type(ch); };
  inp.onfocus=()=>line.classList.add('focus'); inp.onblur=()=>line.classList.remove('focus');
  line.onclick=()=>inp.focus({preventScroll:true});
  help.onpointerdown=e=>{ if(document.activeElement===inp) e.preventDefault(); };
  help.onclick=()=>{ if(qz.busy) return; qxPeek(wd); inp.focus({preventScroll:true}); };
  inp.focus({preventScroll:true}); showHint(line,(s.lang==='en'||/^[\x00-\x7f]+$/.test(text))&&!(isAr()&&/^\d+$/.test(text))?'Type here':'اكتب هنا',500,'qxwrite');
}
document.addEventListener('keydown',e=>{ const inp=$('#qxin'); if(!inp||!inQ()||document.activeElement===inp||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||!qxWrite.type) return;
  const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)) return; inp.focus({preventScroll:true}); qxWrite.type(normDigits(e.key)); e.preventDefault(); });
// tapping the empty dashed box (number bond, number line gap, any gap cell) where the child writes the number opens the keyboard, same as tapping the writing line
document.addEventListener('click',e=>{ const g=e.target.closest&&e.target.closest('.qmb.gap,.qmb.cur,.qmcell.gap,.qmcell.cur'); const inp=$('#qxin'); if(!g||!inp||!inQ()||!document.body.contains(inp)) return; inp.focus({preventScroll:true}); });
function qxArrange(box,q,s,run){
  // ONE ordering template for letters, syllables, words and sentence pieces (Ahmed 2026-11-21): `arrange` (a word or sentence in item.word, set.words = whole words) and
  // `order` (item.chunks, optional item.end / item.say / item.img) are two type names of THIS function; the data only says what the pieces are.
  const CH=Array.isArray(q.chunks)&&q.chunks.length?q.chunks:null, WS=!!(CH||q.words||s.words), wd=WS?el('b','qxw qxwords'):qxWordEl(q.word,q.split), line=el('div','qxline');   // q.split = [group,...]: the whole word is shown above, the blanks are grouped with slashes (letters or syllables); the tiles are still single letters
  if(CH&&CH.length>7) box.classList.add('many');
  if(WS) box.classList.add('sent');   // pieces of a sentence: smaller line (css .qx.sent .qxw)
  if(q.split&&!WS){ box.append(el('b','qxw qxshow',q.word)); wd.classList.add('qxsplit'); }   // words: the tiles are whole words of a sentence
  if(WS){ (CH||q.word.split(' ')).forEach(w=>wd.append(el('span','lt hid',w))); }
  line.append(wd); box.append(line);
  if(q.split&&!WS){ $$('.wsg',wd).forEach((g,k)=>{ if(k) g.before(el('span','qxsl','/')); }); qxOneLine(wd,box); }   // word analysis: a slash between the parts and the WHOLE row on ONE line (Ahmed 2026-12-18, item 12)
  const gs=CH||(WS?q.word.split(' '):qxLetters(q.word).filter(g=>g!==' ')), tg=(!WS&&q.scr)?qxLetters(q.scr).filter(g=>g!==' '):gs;   // q.scr = the letters already scrambled by the book
  let ord=tg.map((g,k)=>k); if(tg===gs) for(let t=0;t<30;t++){ ord.sort(()=>Math.random()-.5); if(gs.length<2||ord.some((v,k)=>v!==k)) break; }
  const tiles=el('div','qxtiles'); box.append(tiles);
  // ORDER RULE (Marwa 2026-11-01): the tiles are put in order, first piece first. A tile only goes in when it is the piece of the NEXT empty slot (a tap or a drop anywhere on the line); any other tile is a mistake: it goes back + wrong shake.
  const fill=tile=>{ const n=qxNext(wd); if(!n||tile.classList.contains('used')||!(CH?tile.dataset.g===n.textContent:sameLetter(tile.dataset.g,n.textContent))) return false;   // sentence/syllable pieces must match exactly (a syllable with its vowel mark is not the bare letter)
    n.classList.remove('hid'); n.classList.add('got'); tile.classList.add('used'); blip(560+$$('.lt.got',wd).length*40,.05);
    if(CH&&typeof alWordSrc==='function'){ const i=$$('.lt.got',wd).length-1, t=(q.say||CH)[i]; qSound(alWordSrc(t),t); }   // order pieces are read as they are placed
    if(qxDone(wd)){ if(q.end) wd.append(el('span','alend',q.end)); q.solved=true; qxWin(wd,q,CH?(q.winMs||2300):1700); } return true; };
  const place=tile=>fill(tile);
  ord.forEach(k=>{ let t; if(WS){ t=qChBtn(tg[k],true); t.classList.add('qxpill'); } else { t=el('button','qxtile',`<span>${tg[k]}</span>`); } t.dataset.g=tg[k]; tiles.append(t); });   // THE word pill for words / sentence pieces (qChBtn); a round letter tile for single letters
  let drag=null;
  tiles.addEventListener('pointerdown',e=>{ const t=e.target.closest('.qxtile,.qxpill'); if(!t||qz.busy||t.classList.contains('used')) return; e.preventDefault(); hideHint();
    drag={t,x:e.clientX,y:e.clientY,moved:false,g:null}; try{ tiles.setPointerCapture(e.pointerId); }catch(_){} });
  tiles.addEventListener('pointermove',e=>{ if(!drag) return; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return;
    if(!drag.moved){ drag.moved=true; const r=drag.t.getBoundingClientRect(), g=drag.t.cloneNode(true); g.classList.add('ghost'); g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:50;pointer-events:none;margin:0`; document.body.append(g); drag.g=g; drag.t.classList.add('lift'); drag.ox=e.clientX-r.left; drag.oy=e.clientY-r.top; }
    drag.g.style.left=(e.clientX-drag.ox)+'px'; drag.g.style.top=(e.clientY-drag.oy)+'px'; });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; if(d.g) d.g.remove(); d.t.classList.remove('lift'); if(e.type==='pointercancel') return;
    const L=line.getBoundingClientRect(), pad=24, over=e.clientX>L.left-pad&&e.clientX<L.right+pad&&e.clientY>L.top-pad&&e.clientY<L.bottom+pad;
    if(d.moved&&!over) return;   // dropped somewhere else: it just goes back
    if(!place(d.t)) qxBad(d.t); };
  tiles.addEventListener('pointerup',end); tiles.addEventListener('pointercancel',end);
}
// `order` = the same template; its picture is item.img (arrange uses item.pic)
function qxOrder(box,q,s,run){ if(q.img&&!$('.qxpic',box)) box.prepend(el('div','qxpic',`<img src="${R_Q(q.img)}" alt="">`)); qxArrange(box,q,s,run); }

function qxMad(box,q,s,run){
  const gs=qxLetters(q.word), want=[gs[q.mad],gs[q.mm]], labels=s.labels||['',''];
  const word=el('b','qxjoin'), line=el('div','qxline'); gs.forEach((g,i)=>{ const t=el('span','qxl',qxJz(gs,i)); t.dataset.g=g; word.append(t); });   // the word written joined (letters side by side keep joining); every letter can be dragged out of it
  word.style.setProperty('--n',gs.length); line.append(word); box.append(line);
  const slots=el('div','qxslots'); box.append(slots);
  const sl=want.map((g,k)=>{ const d=el('div','qxslot'); d.innerHTML=`<b class="qxsg"></b><small>${labels[k]||''}</small>`; slots.append(d); return d; });
  const nextI=()=>sl.findIndex(d=>!d.classList.contains('got'));
  const fill=(tile,k)=>{ const d=sl[k]; if(!d||d.classList.contains('got')||tile.classList.contains('used')||!sameLetter(tile.dataset.g,want[k])) return false;
    $('.qxsg',d).textContent=want[k]; d.classList.add('got'); tile.classList.add('used'); blip(560+k*80,.05);
    if(nextI()<0) qxWin(slots,q,1700); return true; };
  let drag=null;
  word.addEventListener('pointerdown',e=>{ const t=e.target.closest('.qxl'); if(!t||qz.busy||t.classList.contains('used')) return; e.preventDefault(); hideHint();
    drag={t,x:e.clientX,y:e.clientY,moved:false,g:null}; try{ word.setPointerCapture(e.pointerId); }catch(_){} });
  word.addEventListener('pointermove',e=>{ if(!drag) return; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return;
    if(!drag.moved){ drag.moved=true; const g=el('div','qxtile ghost',`<span>${drag.t.dataset.g}</span>`); g.style.cssText='position:fixed;z-index:50;pointer-events:none;margin:0'; document.body.append(g); drag.g=g; drag.t.classList.add('lift'); }
    const r=drag.g.getBoundingClientRect(); drag.g.style.left=(e.clientX-r.width/2)+'px'; drag.g.style.top=(e.clientY-r.height*.8)+'px'; });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; if(d.g) d.g.remove(); d.t.classList.remove('lift'); if(e.type==='pointercancel') return;
    let k=-1; if(d.moved){ const pad=18; k=sl.findIndex(x=>{ const r=x.getBoundingClientRect(); return e.clientX>r.left-pad&&e.clientX<r.right+pad&&e.clientY>r.top-pad&&e.clientY<r.bottom+pad; }); if(k<0) return; }   // dropped elsewhere: it just goes back
    else k=nextI();   // a tap goes to the first empty place
    if(!fill(d.t,k)) qxBad(d.t); };
  word.addEventListener('pointerup',end); word.addEventListener('pointercancel',end);
  showHint($$('.qxl',word)[q.mad],'اسحب الحرف',700,'qxmad');   // the usual first-time guide: a short note with an arrow
}

// qa = book "question and answer": the picture, the question (red) and its answer (blue); nothing to choose. Both are read aloud, question first, then it goes on.
// item: {ask, word: the answer sentence, audio: question sound, ansAudio: answer sound, pic}. Tap the question or the answer to hear just that one, the speaker for both.
function qxQA(box,q,s,run){
  const t=el('div','qxqa');
  const a=el('button','qxqq',q.ask), b=el('button','qxqa-a',q.word);
  a.onclick=()=>{ if(!qz.busy) qxQALine(a,q.audio,q.ask); }; b.onclick=()=>{ if(!qz.busy) qxQALine(b,R_Q(q.ansAudio),q.word); };
  t.append(a,b); box.append(t);
}
async function qxQALine(btn,src,text){ btn.classList.add('lit'); await qSound(src,text); btn.classList.remove('lit'); }
async function qxQAPlay(q,run){
  if(qz.busy) return; qz.busy=true; const [a,b]=[$('.qxqq'),$('.qxqa-a')];
  await qxQALine(a,q.audio,q.ask); if(run!==qz.run||!inQ()) return;
  await new Promise(r=>setTimeout(r,350)); if(run!==qz.run||!inQ()) return;
  await qxQALine(b,R_Q(q.ansAudio),q.word); if(run!==qz.run||!inQ()) return;
  return qAdvance(run,900);
}

// qa "together" (Marwa 2026-11-05, RULES.md "Q&A slides"): the pairs are SLIDES like the listening lesson's segment slides (the same book card:
// picture in its frame, the question and its answer on the light panel over its bottom edge). One slide per pair, the same slide-in / picture fade,
// the text reads by itself (question then answer) and goes on to the next slide; no speaker beside a line. Any tap or a slide change by the child
// stops the sound (a tap on a line reads that line). The side button = Listen (from this slide on) / Stop. Swipe = the shared pager (book.js, q.sl).
function qxQAAll(box,q,s,run){
  box.classList.add('qa-slides'); let tok=0, i=0, playing=false, lines=[];
  const scene=el('div','scene story point slide qasl'), fig=el('div','pfig'), card=el('div','scard'), pbox=el('div','pbox'), img=el('img'), note=el('div','note');
  const badge=el('span','sbadge');
  img.alt=''; img.draggable=false; pbox.append(img); card.append(pbox,note,badge); fig.append(card); scene.append(fig); box.append(scene);
  // one card size for every slide (the pictures differ in shape): the picture sits whole inside the frame
  preloadImgs(q.items.map(it=>it.pic).filter(Boolean));
  const live=()=>scene.isConnected&&qz.list[qz.i]===q&&run===qz.run&&inQ();
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const paint=()=>{ if(!scene.isConnected) return; listenRail({on:playing,stop,play:()=>play(),again:()=>play()}); };
  const one=async(w,src,t,k)=>{ w.classList.add('reading'); playing=true; paint(); await qSound(src,t); w.classList.remove('reading'); return k===tok&&live(); };
  function stop(){ ++tok; vStop(); playing=false; $$('.w.reading',note).forEach(x=>x.classList.remove('reading')); paint(); }
  const text=k=>{ const it=q.items[k], inn=el('div','in'), ul=el('ul','lines');
    lines=[[it.ask,it.audio,'qa-q'],[it.word,R_Q(it.ansAudio),'qa-a']].filter(x=>x[0]).map(([t,src,c])=>{ const li=el('li','line '+c), tx=el('span','txt'), w=el('span','w',t); tx.append(w); li.append(tx); ul.append(li);
      li.addEventListener('click',ev=>{ ev.stopPropagation(); stop(); const k=tok; one(w,src,t,k).then(()=>{ if(k===tok){ playing=false; paint(); } }); }); return {w,src,t}; });
    inn.append(ul); return inn; };
  // the words are as big as the panel allows: shrink only when a slide would not fit (as fitStory)
  let fsK='', fsV=0;   // ONE size for every slide: the biggest at which all of them fit
  const fit=()=>{ const inn=$('.in:last-child',note); if(!inn||!note.clientHeight) return; const k=note.clientWidth+'x'+note.clientHeight;
    if(k!==fsK){ inn.style.fontSize=''; let fs=parseFloat(getComputedStyle(inn).fontSize); const keep=lines;
      q.items.forEach((_,j)=>{ const t=text(j); t.style.cssText+='visibility:hidden;position:absolute;left:0;right:0;top:0;height:auto'; t.style.fontSize=fs+'px'; note.append(t); for(let n=0;n<80&&t.offsetHeight>note.clientHeight-2&&fs>11;n++){ fs-=.5; t.style.fontSize=fs+'px'; } t.remove(); });
      lines=keep; fsK=k; fsV=fs; }
    $$('.in',note).forEach(x=>x.style.fontSize=fsV+'px'); };
  new ResizeObserver(fit).observe(card);
  function show(k,d){ i=k; badge.textContent=num(k+1); const old=$('.in',note), nin=text(k), u=q.items[k].pic; note.append(nin); fit();
    if(anim&&d){ G.killTweensOf([old,nin]); G.fromTo(nin,{x:d*60,opacity:0},{x:0,opacity:1,duration:.32,ease:'power2.out',clearProps:'transform,opacity'});
      if(old) G.to(old,{x:-d*60,opacity:0,duration:.28,ease:'power2.in',onComplete:()=>old.remove()}); } else if(old) old.remove();
    if(u&&img.dataset.u!==u){ img.dataset.u=u; if(anim&&d){ G.killTweensOf(pbox); G.timeline().to(pbox,{opacity:0,duration:.22,ease:'power1.in'}).call(()=>{ img.src=u; }).to(pbox,{opacity:1,duration:.3,ease:'power1.out',clearProps:'opacity'}); } else img.src=u; }
    lnavPaint(); }
  // from this slide on to the end: question, short pause, answer, then the next slide; after the last one the exercise is done
  async function play(){ const k0=++tok; vStop();
    for(;;){ for(let j=0;j<lines.length;j++){ const L=lines[j]; if(!(await one(L.w,L.src,L.t,k0))) return; await sleep(j<lines.length-1?350:700); if(k0!==tok||!live()) return; }   // an item without "ask" is an answer-only slide
      if(i+1<q.items.length) show(i+1,1); else break; await sleep(450); if(k0!==tok||!live()) return; }
    playing=false; paint(); if(qz.busy) return; qz.busy=true; q.solved=true; return qAdvance(run,900,true); }
  q.sl={live,i:()=>i,n:q.items.length,go:d=>{ stop(); show(i+d,d); }};   // the shared pager's model (book.js lnavModel): the child's swipe moves the slides first
  scene.addEventListener('click',()=>{ if(playing) stop(); });
  $('#lesson').classList.add('qrail'); show(0,0); paint(); box._after=()=>play();
}

// a computer keyboard writes at once: a key pressed while no box has focus goes into the writing box on screen (letters questions and the vocabulary Write), no click needed
addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1) return; const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const inp=['qxin','vin'].map(id=>document.getElementById(id)).find(x=>x&&x.isConnected&&x.offsetParent!==null); if(!inp) return;
  e.preventDefault(); inp.focus({preventScroll:true}); inp.value=e.key; inp.dispatchEvent(new Event('input',{bubbles:true})); });


// story = the book's "listen to the story and jump when you hear a word with the letter": the story picture (big, cut) with a small listen/stop button on it, the story text in a panel under it; it plays by itself after the task is read, a word with the set's letter gets a small pop when it is read, then the closing question is read (and shown). The child jumps by herself, nothing to tap.
// item: {scene (the book's story picture, cut, transparent), text, audio, times?: [[start,end] per word, from the recording], ask, askAudio}; set: "letter":"ا" (the letter looked for, forms of alef count as one)
const qxNorm=t=>t.replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا');
function qxStory(box,q,s,run){
  const L=qxNorm(s.letter||''), ws=q.text.split(/\s+/).filter(Boolean), tm=q.times||[]; let tok=0;
  const fig=el('div','qxsc',`<span class="qxsi"><img src="${R_Q(q.scene)}" alt=""></span>`);
  const tx=el('div','qxstory'), els=ws.map(w=>{ const sp=el('span','w',w); if(L&&qxNorm(w).includes(L)) sp.dataset.hit=1; tx.append(sp,' '); return sp; });
  const ask=el('div','qxstask',q.ask); ask.hidden=true; tx.append(ask); box.append(fig,tx);
  // the picture takes what is left between the stars and the bottom after the text panel (never cropped, never over the stars); a very long text scrolls inside its own panel
  const fit=()=>{ if(!box.isConnected) return; const img=$('img',fig), H=box.clientHeight, gap=parseFloat(getComputedStyle(box).rowGap)||8; tx.style.maxHeight=''; let th=tx.offsetHeight; if(H-th-gap<H*.4){ tx.style.maxHeight=Math.round(H*.55)+'px'; th=tx.offsetHeight; } const a=Math.max(60,H-th-gap); fig.style.height=a+'px'; img.style.maxHeight=a+'px'; };
  new ResizeObserver(fit).observe(box); $('img',fig).addEventListener('load',fit); requestAnimationFrame(fit);
  const stop=()=>{ ++tok; vStop(); els.forEach(e=>e.classList.remove('reading','pop')); };
  $('#lesson').classList.add('qrail');   // the shared rail (listenRail: toggle + Restart), never a button on the picture (Ahmed 2026-12-10)
  const paint=on=>{ if(!box.isConnected) return; listenRail({on,stop:()=>{ stop(); paint(false); },play:()=>play(),again:()=>play()}); };
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function play(){ const t=++tok; vStop(); ask.hidden=true; paint(true); const est=i=>tm[i]?tm[i][0]*1000:i*350;   // no recording timings yet: an even pace
    const snd=qSound(R_Q(q.audio),''); const sched=els.map((e,i)=>setTimeout(()=>{ if(t!==tok) return; els.forEach(x=>x.classList.remove('reading')); e.classList.add('reading'); if(e.dataset.hit){ e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } },est(i)));
    await Promise.all([snd,sleep(ws.length*350)]); sched.forEach(clearTimeout); if(t!==tok||run!==qz.run||!inQ()) return;
    els.forEach(x=>x.classList.remove('reading')); await sleep(500); if(t!==tok||run!==qz.run||!inQ()) return;
    ask.hidden=false; await qSound(R_Q(q.askAudio),q.ask); if(t!==tok||run!==qz.run||!inQ()) return;
    paint(false); if(qz.busy) return; qz.busy=true; q.solved=true; return qAdvance(run,1500,true); }
  paint(false); box._after=()=>play();
}
QM.story={sheet:'box', own:1, noword:1, notsay:1, bulb:0, draw:qxStory};

// sound = the book's "say the letter with its haraka": big pictures in cloud frames, each with its letter+haraka above (book order, first = right). It plays by itself: every picture's whole sentence in turn
// (item.audio = a LIST of library recordings said one after another: letter name, haraka name, the sound, the word), the picture being said is lit; tapping a picture says its sentence again by itself. Listen/stop on the side; done when the autoplay ends.
// item: {ask: the letter with its haraka, word, pic, audio: [files]}
function qxSound(box,q,s,run){
  const row=el('div','qxsd'); let tok=0; const items=q.items;
  const cells=items.map((it,i)=>{ const b=el('button','qsd',`<b>${it.ask}</b><span class="qsdp"><img src="${R_Q(it.pic)}" alt=""></span>`); b.setAttribute('aria-label',it.word); row.append(b); return b; });
  box.append(row);
  const say=async(i,t)=>{ cells[i].classList.add('lit'); for(const f of [].concat(items[i].audio)){ if(t!==tok) break; await qSound(R_Q(f),''); } cells[i].classList.remove('lit'); };
  const sideBtn=on=>{ if(!row.isConnected) return; listenRail({on,play:()=>playAll(),again:()=>playAll(),stop:()=>{ ++tok; vStop(); cells.forEach(c=>c.classList.remove('lit')); sideBtn(false); }}); };
  async function playAll(){ const t=++tok; vStop(); sideBtn(true);
    for(let i=0;i<cells.length;i++){ if(t!==tok||run!==qz.run||!inQ()) return; await say(i,t); await new Promise(r=>setTimeout(r,500)); }
    if(t!==tok||run!==qz.run||!inQ()) return; sideBtn(false); if(qz.busy) return; qz.busy=true; q.solved=true; return qAdvance(run,1200,true); }
  cells.forEach((b,i)=>b.addEventListener('click',()=>{ const t=++tok; vStop(); cells.forEach(c=>c.classList.remove('lit')); sideBtn(false); say(i,t); }));
  $('#lesson').classList.add('qrail'); sideBtn(false); box._after=()=>playAll();
}
QM.sound={sheet:'box', own:1, noword:1, bulb:0, draw:qxSound};

// puzzle = the book's "say, then merge the letters to make a word": our own clean puzzle pieces (one letter each, centred inside, drawn in SVG) lie scattered under the word frame; the frame above shows one faint empty piece per letter.
// The child drags each piece to ITS place in the frame (it snaps; a wrong place does not), tapping a piece says that letter's sound. When all are placed the pieces disappear, the written word shows in the frame and is read.
// Dragging never moves the page (board is data-noswipe) and nothing jumps to another question by itself. ONE listen icon (beside the picture, the word to build).
// item: {word, pieces: [text per piece, FIRST = RIGHTMOST], pieceAudio?: [file per piece], audio (the word), pic?}
const QXP_COL=[['#8CCB3C','#5E9A1E'],['#F27CA8','#C4467A']];
function qxPieceSvg(i,n,ghost){ const c=QXP_COL[i%2], knob=i<n-1, sock=i>0;   // knob to the left (into the next piece), socket on the right (takes the previous piece's knob)
  const d='M0,0 H100 V'+(sock?'35 a15,15 0 0,0 0,30 V':'')+'100 H0 V'+(knob?'65 a15,15 0 1,1 0,-30 V':'')+'0 Z';
  return `<svg viewBox="0 0 100 100" style="overflow:visible" aria-hidden="true"><path d="${d}" fill="${ghost?'rgba(255,255,255,.16)':c[0]}" stroke="${ghost?'rgba(255,255,255,.7)':c[1]}" stroke-width="${ghost?3:4}" ${ghost?'stroke-dasharray="7 6"':''} stroke-linejoin="round"/></svg>`; }
function qxPuzzle(box,q,s,run){   // Ahmed 2026-12-04: the ONE shared engine (js/puzzle.js): every piece incl. the LAST says its sound, then the whole word is said once it is written joined
  puzzleBoard(box,{pieces:q.pieces,word:q.word,rtl:true,
    say:i=>{ vStop(); return qSound(q.pieceAudio&&q.pieceAudio[i]?R_Q(q.pieceAudio[i]):null,''); },
    whole:()=>{ vStop(); q.solved=true; return qSound(q.audio?R_Q(q.audio):null,q.word); },
    alive:()=>run===qz.run&&inQ(), done:()=>qStar() });
}
QM.puzzle={sheet:'box', noword:1, draw:qxPuzzle, help:(q,w)=>$$('.qxpp:not(.in):not(.gone)',w).slice(0,1)};   // Help (every type has one, Ahmed 2026-12-18): the next loose piece lights
// face = the book's "draw the missing parts of the face" (Marwa 2026-11-02: drag-and-drop with the book's own pictures): the face (its dotted places show where parts go) stands on one side, the loose parts lie on the other.
// The child drags each part to ITS place on the face (it snaps; a wrong place goes back), tapping a part says its name. When all are placed the star comes. Dragging never moves the page (board is data-noswipe).
// item: {word (the face's name), face: picture, parts: [{pic, x, y (centre of its place, % of the face), w (its width, % of the face), word?, audio?}]}
function qxFace(box,q,s,run){
  const bd=el('div','qxfb'); bd.dataset.noswipe=1; box.append(bd);
  const fi=el('img','qxff'); fi.alt=''; fi.draggable=false; fi.src=R_Q(q.face); bd.append(fi);
  const P=q.parts.map((t,i)=>{ const im=el('img','qxfp'); im.alt=''; im.draggable=false; im.src=R_Q(t.pic); bd.append(im); return {e:im,t,i,s:i,x:0,y:0,tx:0,ty:0,w:0,h:0,tw:0,th:0,in:false}; });
  let done=false, fx=0,fy=0,fw=0,fh=0; const put=p=>{ p.e.style.transform=`translate(${p.x}px,${p.y}px)`; };
  const say=p=>p.t.audio?qSound(R_Q(p.t.audio),p.t.word||''):null;
  const size=p=>{ const w=p.in?p.tw:p.w, h=p.in?p.th:p.h; p.e.style.width=w+'px'; p.e.style.height=h+'px'; };
  const layout=()=>{ const W=bd.clientWidth,H=bd.clientHeight; if(!W||!H||!fi.naturalWidth||done) return;
    const ar=fi.naturalWidth/fi.naturalHeight; const sy=$('.qxsay',box), sw=sy&&!sy.hidden&&sy.offsetParent?sy.offsetWidth+6:0;   // the face starts right of the Listen speaker, never under it
    fh=H*.96; fw=fh*ar; if(fw>W*.62-sw){ fw=W*.62-sw; fh=fw/ar; } fx=Math.max(W*.01,sw); fy=(H-fh)/2;
    Object.assign(fi.style,{left:fx+'px',top:fy+'px',width:fw+'px',height:fh+'px'});
    const trX=fx+fw+W*.03, trW=Math.max(20,W-trX), n=P.length;
    P.forEach((p,k)=>{ const nw=p.e.naturalWidth||1, nh=p.e.naturalHeight||1; p.tw=p.t.w/100*fw; p.th=p.tw*nh/nw;   // tw/th = its true size on the face
      const m=Math.max(1,Math.min(1.8,Math.max(H*.09,46)/Math.max(p.tw,p.th))); p.w=p.tw*m; p.h=p.th*m;   // loose parts are never tiny: easy to grab on a phone / iPad
      size(p);
      const st=P[p.s].t; p.cx=fx+st.x/100*fw; p.cy=fy+st.y/100*fh; p.tx=p.cx-p.tw/2; p.ty=p.cy-p.th/2;   // p.s = the place (slot) this part belongs in
      if(p.in){ p.x=p.tx; p.y=p.ty; } put(p); });
    const cols=[P.filter((_,k)=>k%2===0).reverse(),P.filter((_,k)=>k%2===1)]; cols.forEach((c,ci)=>c.forEach((p,j)=>{ if(p.in) return; const step=fh/c.length; p.x=trX+(trW-p.w)*(ci?.78:.22); p.y=fy+step*(j+.5)-p.h/2; put(p); })); };   // two columns, one slot of the height each: loose parts never overlap
  async function finish(){ if(done) return; done=true;   // when the last piece lands, only the WHOLE word is said, as one clip (no piece sounds after each other); it is written joined
    vStop(); if(run!==qz.run||!inQ()) return; q.solved=true; await new Promise(r=>setTimeout(r,350)); if(run!==qz.run||!inQ()) return; qStar(); }
  // Forgiving drag (Ahmed 2026-11-10, shared look: touch grabs the NEAREST loose part within a wide margin, a drop near the right place snaps, an identical twin place also counts):
  const grab=ev=>{ const r=bd.getBoundingClientRect(), px=ev.clientX-r.left, py=ev.clientY-r.top; let best=null,bd2=1e9;
    P.forEach(p=>{ if(p.in) return; const m=Math.max(16,Math.min(p.w,p.h)*.5), cx=p.x+p.w/2, cy=p.y+p.h/2;
      if(px>=p.x-m&&px<=p.x+p.w+m&&py>=p.y-m&&py<=p.y+p.h+m){ const d=Math.hypot(px-cx,py-cy); if(d<bd2){ bd2=d; best=p; } } }); return best; };
  let cur=null,sx,sy,x0,y0,moved=false;
  bd.addEventListener('pointerdown',ev=>{ if(done) return; const p=grab(ev); if(!p) return; ev.preventDefault(); ev.stopPropagation(); try{ bd.setPointerCapture(ev.pointerId); }catch(e){}
    cur=p; sx=ev.clientX; sy=ev.clientY; x0=p.x; y0=p.y; moved=false; p.e.classList.add('drag'); });
  bd.addEventListener('pointermove',ev=>{ if(!cur) return; const dx=ev.clientX-sx,dy=ev.clientY-sy; if(!moved&&Math.hypot(dx,dy)<8) return; moved=true; ev.preventDefault();
    cur.x=Math.min(Math.max(0,x0+dx),bd.clientWidth-cur.w); cur.y=Math.min(Math.max(0,y0+dy),bd.clientHeight-cur.h); put(cur); });
  const up=ev=>{ if(!cur) return; ev.stopPropagation(); const p=cur; cur=null; p.e.classList.remove('drag'); if(!moved){ say(p); return; }
    const cx=p.x+p.w/2, cy=p.y+p.h/2, reach=Math.max(p.w,p.h,p.tw,p.th)*.9+20;
    let tgt=null,td=1e9; P.forEach(z=>{ if(z.in||(z!==p&&z.t.pic!==p.t.pic)) return; const d=Math.hypot(cx-z.cx,cy-z.cy); if(d<reach&&d<td){ td=d; tgt=z; } });   // z = a free place with the same part (the two eyes / two brows are alike)
    if(tgt){ if(tgt!==p){ const k=p.s; p.s=tgt.s; tgt.s=k; p.tx=tgt.cx-p.tw/2; p.ty=tgt.cy-p.th/2; tgt.tx=p.cx-tgt.tw/2; tgt.ty=p.cy-tgt.th/2; const c=[p.cx,p.cy]; [p.cx,p.cy]=[tgt.cx,tgt.cy]; [tgt.cx,tgt.cy]=c; }
      p.in=true; size(p); p.x=p.tx; p.y=p.ty; p.e.classList.add('in'); put(p); say(p); if(P.every(z=>z.in)) finish(); }
    else layout(); };
  bd.addEventListener('pointerup',up); bd.addEventListener('pointercancel',up);
  box._after=()=>layout(); fi.addEventListener('load',layout); P.forEach(p=>p.e.addEventListener('load',layout)); requestAnimationFrame(layout); new ResizeObserver(layout).observe(bd);
}
QM.face={sheet:'box', noword:1, draw:qxFace, help:(q,w)=>$$('.qxfp:not(.in)',w).slice(0,1)};   // Help: the next loose part lights
/* "colour the table" (Math 6-1 and every data / graph question): ONE question with the real TABLE drawn here - a column per kind, 10 empty boxes each, the name under it - and the picture beside it.
   The child taps the next box from the BOTTOM up in each column until its count is right (tap the top coloured box again to take it back). Arabic: picture on the right, first column on the right.
   Data: set {"type":"colour","table":true,"items":[{"word","num","total","off","on","pic"}]}. */
function qxColourTable(box,q,s,run){
  const its=q.items, rtl=isAr(), bd=el('div','qxcb qxct'); bd.dataset.noswipe=1; if(rtl) bd.classList.add('rtl'); box.append(bd);
  const pic=its.find(i=>i.pic); if(pic){ const pw=el('div','qxpw'), pi=el('img','qxcp qxctp'); pi.alt=''; pi.draggable=false; pi.src=R_Q(pic.pic); pw.append(pi); bd.append(pw);
    /* tap a thing of the picture = it is ringed and numbered (ring colour = its kind); tap it again = taken back. item.marks = [[cx,cy,r] fractions of the picture] (Ahmed 2026-11-18) */
    const RC=['#E8443A','#2A7FD8','#2FA84F','#F29A1F']; const nums=its.map(()=>[]);
    const renum=k=>nums[k].forEach((m,i)=>{ m.b.textContent=i+1; });
    its.forEach((it,k)=>(it.marks||[]).forEach(([cx,cy,r])=>{ const m=el('button','qxmk'); m.type='button'; m.setAttribute('aria-label',it.word); m.style.cssText=`left:${cx*100}%;top:${cy*100}%;width:${r*200}%;--rc:${RC[k%4]}`;
      m.dataset.ph=1; m.addEventListener('click',ev=>{ ev.stopPropagation(); if(done) return; const at=nums[k].findIndex(x=>x.m===m); if(at>=0){ nums[k].splice(at,1); m.classList.remove('on'); m.innerHTML=''; renum(k); return; }
        const b=el('i','',''); m.innerHTML=''; m.append(b); m.classList.add('on'); nums[k].push({m,b}); renum(k); try{ blip(520+nums[k].length*40,.05); }catch(e){} }); pw.append(m); })); }
  const tb=el('div','qxtb'); tb.style.setProperty('--n',its.length); if(rtl) tb.dir='rtl'; bd.append(tb); let done=false;
  const cols=its.map(it=>{ const c=el('div','qxtc'), cells=[]; for(let j=0;j<it.total;j++){ const im=el('img','qxcs qxtcell'); im.alt=''; im.draggable=false; im.src=R_Q(it.off); im.dataset.on=0; c.append(im); cells.push(im); }
    c.append(el('b','qxtl',it.word)); tb.append(c); return {it,cells}; });   // the cells are drawn top to bottom; the first one in the array is the TOP one: index from the bottom = total-1-j
  const nOn=c=>c.cells.filter(x=>x.dataset.on==='1').length, bad=e=>{ e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); };
  async function finish(){ if(done) return; done=true; await new Promise(r=>setTimeout(r,450)); if(run!==qz.run||!inQ()) return; q.solved=true; qStar(); }
  cols.forEach(c=>c.cells.forEach((cell,j)=>cell.addEventListener('click',ev=>{ ev.stopPropagation(); if(done) return;
    const t=c.it.total, fromBottom=t-1-j, n=nOn(c);
    if(cell.dataset.on==='1'){ if(fromBottom===n-1){ cell.dataset.on=0; cell.src=R_Q(c.it.off); } else bad(cell); return; }
    if(fromBottom!==n||n>=c.it.num){ bad(cell); return; }   // only the next box from the bottom; never more than the count
    cell.dataset.on=1; cell.src=R_Q(c.it.on); if(cols.every(k=>nOn(k)===k.it.num)) finish(); })));
}
function qxColour(box,q,s,run){
  if(q.table) return qxColourTable(box,q,s,run);
  const bd=el('div','qxcb'); bd.dataset.noswipe=1; box.append(bd);
  if(q.pic){ const pi=el('img','qxcp'); pi.alt=''; pi.draggable=false; pi.src=q.pic; bd.append(pi); bd.classList.add('qxcpm'); }   // Math 6-1: count the things in the picture, then colour that many (the number is not shown)
  else { const nb=el('button','qxcn'); nb.type='button'; nb.textContent=q.num; nb.onclick=()=>{ if(q.audio) qSound(R_Q(q.audio),q.word||''); }; bd.append(nb); }
  const row=el('div','qxcr'); bd.append(row); let on=0, done=false;
  const cells=[]; for(let i=0;i<q.total;i++){ const im=el('img','qxcs'); im.alt=''; im.draggable=false; im.src=R_Q(q.off); im.dataset.on=0; row.append(im); cells.push(im); }
  const cnt=()=>cells.filter(c=>c.dataset.on==='1').length;
  async function finish(){ if(done) return; done=true;   // when the last piece lands, only the WHOLE word is said, as one clip (no piece sounds after each other); it is written joined
    vStop(); if(run!==qz.run||!inQ()) return; q.solved=true; await new Promise(r=>setTimeout(r,450)); if(run!==qz.run||!inQ()) return; qStar(); }
  cells.forEach(c=>c.addEventListener('click',ev=>{ ev.stopPropagation(); if(done) return;
    if(c.dataset.on==='1'){ c.dataset.on=0; c.src=R_Q(q.off); return; }
    if(cnt()>=q.num){ c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); return; }
    c.dataset.on=1; c.src=R_Q(q.on); if(cnt()===q.num) finish(); }));
}
QM.colour={sheet:'box', noword:1, draw:qxColour, help:(q,w)=>{   // Help: the next box to colour lights (table: next box from the bottom of the first column that is not complete)
  if(q.table){ const cols=$$('.qxtc',w); for(let k=0;k<cols.length;k++){ const it=q.items[k], cs=$$('.qxtcell',cols[k]), n=cs.filter(c=>c.dataset.on==='1').length; if(it&&n<it.num) return [cs[it.total-1-n]]; } return []; }
  const cs=$$('.qxcs',w), n=cs.filter(c=>c.dataset.on==='1').length; return n<q.num?cs.filter(c=>c.dataset.on!=='1').slice(0,1):[]; }};

QM.position={sheet:'box', draw:qxPosition, help:(q,w)=>[$$('.qxc',w)[q.at]]};
QM.vowel={sheet:'box', draw:qxVowel, help:(q,w)=>$$('.qxchoices .qlet',w).filter(b=>b.textContent===q.answer)};
QM.write={sheet:'box', bulb:0, draw:qxWrite};
QM.mad={sheet:'box', draw:qxMad, help:(q,w)=>{ const k=$$('.qxslot',w).findIndex(d=>!d.classList.contains('got')); if(k<0) return []; const g=glyphs(q.word)[k?q.mm:q.mad]; return $$('.qxl:not(.used)',w).filter(b=>sameLetter(b.dataset.g,g)).slice(0,1); }};
QM.arrange={sheet:'box', draw:qxArrange, help:(q,w)=>{ const n=$('.qxw .lt.hid',w); return n?$$('.qxtile:not(.used),.qxpill:not(.used)',w).filter(b=>q.chunks?b.dataset.g===n.textContent:sameLetter(b.dataset.g,n.textContent)).slice(0,1):[]; }};
QM.order={sheet:'box', quiet:1, draw:qxOrder, help:QM.arrange.help};   // same template as arrange (see qxArrange); quiet = no speaker, nothing read before the child orders the pieces
QM.qa={sheet:'box', bulb:0, draw:qxQA};

/* RULE: while the phone keyboard is open the word stays above it, and the Help bulb moves beside the word: shared, js/wordslots.js (wsKeep) */

/* first    = "write the FIRST letter of each picture's word, then merge the letters into the new word" (book booklet ex12): a row of pictures, a place under each for its first letter (typed), then the merged word is typed. The result picture (q.pic) is on top.
   item: {word: the merged word, result: its picture, parts:[{pic, first: the letter}, ...] (a part with "text" instead of "pic" shows that word, for a book page without pictures), hush: true (the word is the answer, so no speaker)} */
function qxFirst(box,q,s,run){
  const row=el('div','qxfirsts'), cells=q.parts.map(p=>{ const f=el('figure','qxfi'); f.append(p.pic?el('div','qxfp2',`<img src="${R_Q(p.pic)}" alt="">`):el('div','qxftx',p.text)); const h=el('div','qxfh'); f.append(h); row.append(f); return h; });
  let rc=null; if(q.result){ row.append(el('span','qxeq','=')); const f=el('figure','qxfi'); f.append(el('div','qxfp2',`<img src="${R_Q(q.result)}" alt="">`)); rc=el('div','qxfh'); f.append(rc); row.append(f); }   // the merged word's own picture and its place, after "="
  box.append(row);
  // ALL the places show from the start (Ahmed 2026-11-13): every letter's empty place under its picture and the merged word's places under the result; the live line replaces its ghost when its turn comes
  const ghost=(h,t)=>{ if(!h||!t) return; const w=el('div','qxline qxgl'); w.append(qxWordEl(t,null,s.faint,/^[\x00-\x7f]+$/.test(t),null)); h.append(w); };
  cells.forEach((h,i)=>ghost(h,q.parts[i].first)); ghost(rc,q.word);
  const stage=k=>{ const last=k>=q.parts.length;
    qxWrite(box,q,s,run,last?q.word:q.parts[k].first,last?null:()=>{ stage(k+1); });
    const ln=$$('.qxline:not(.qxgl)',box).pop(); if(ln){ const h=(last&&rc?rc:cells[k]); $$('.qxgl',h).forEach(x=>x.remove()); h.append(ln); } };
  stage(0);
}
QM.first={sheet:'box', noword:1, bulb:0, draw:qxFirst};
/* common   = "find the letter the pictures share, then write it" (booklet Arabic u4l3 ex12): a row of pictures and ONE place under them where the letter is typed. ONE template for every lesson.
   item: {pics:[picture,...], letter: the common letter, hush: true (the letter is the answer, so no speaker)} */
function qxCommon(box,q,s,run){
  const row=el('div','qxfirsts qxcommon'); q.pics.forEach(p=>{ const f=el('figure','qxfi'); f.append(el('div','qxfp2',`<img src="${p}" alt="">`)); row.append(f); });
  box.append(row); const h=el('div','qxfh qxcc'); box.append(h);
  qxWrite(box,q,s,run,q.letter); const ln=$$('.qxline',box).pop(); if(ln) h.append(ln);
}
QM.common={sheet:'box', noword:1, bulb:0, draw:qxCommon};


/* build    = "make words from these letters" (book workbook): ALL the letters sit on top once, each can be dragged (or tapped) as many times as the child wants into the places below, one place per word to build (3-4 places). A place that spells one of the words locks in green; the question is done when `need` words are built.
   item: {letters:["أ","ب",...], words:["أَب","أُمّ",...] (the words that count, marks ignored), slots:4, need:3} */
function qxBuild(box,q,s,run){
  const key=t=>(t||'').replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا'), ok=(q.words||[]).map(w=>({k:key(w),w}));
  const fits=l=>{ const c={}; (q.letters||[]).forEach(g=>{ const t=key(g); c[t]=(c[t]||0)+1; }); return l.every(g=>{ const t=key(g); return c[t]>0&&c[t]--; }); };   // a dictionary word may use each given letter only as many times as it is given
  let DICT=null; fetch('data/arabic/dict.json').then(r=>r.ok?r.json():[]).then(j=>{ DICT=new Set(j); }).catch(()=>{});
  const bank=el('div','qxtiles qxbank'); (q.letters||[]).forEach(g=>{ const t=el('button','qxtile',`<span>${g}</span>`); t.dataset.g=g; bank.append(t); });
  if(q.pics&&!q.picWords&&q.words&&q.words.length===q.pics.length) q.picWords=q.words.map(w=>[w]);   // pictures + one word per picture (same order): every place gets exactly the word's letter boxes, never fewer
  const places=el('div','qxbplaces'), P=[]; const PW=q.pics&&q.picWords;   // picWords (with pics): place i belongs to picture i and accepts ONLY that picture's name (list of spellings), with exactly as many letter boxes as the name has letters; a built word turns into one joined written word
  for(let i=0;i<(PW?q.pics.length:(q.slots||4));i++){ const d=el('div','qxbp'), w=el('b','qxbw'), c=el('button','qxbx','×'); c.setAttribute('aria-label','Clear'); d.append(w,c); places.append(d); P.push({d,w,c,l:[],done:false,i}); }
  if(PW){ const cols=[...places.children]; cols.forEach((d,i)=>{ const col=el('div','qxbcol'), f=el('figure','qxfi'); f.append(el('div','qxfp2',`<img src="${q.pics[i]}" alt="">`)); d.replaceWith(col); col.append(f,d); }); }   // pictures stand at the sides: each one right above its own place
  if(q.pics&&q.pics.length&&!PW){ const pr=el('div','qxfirsts qxbpics'); q.pics.forEach(u=>{ const f=el('figure','qxfi'); f.append(el('div','qxfp2',`<img src="${u}" alt="">`)); pr.append(f); }); box.append(pr); }   // "pics": the book's pictures of the words to make (shown above the letters; the answer is still ANY word the letters make)
  box.append(bank,places);
  const MAXL=PW?6:6, need=P.length, pwN=p=>PW?(q.picWords[p.i][0].match(/[^ً-ْٰـ][ً-ْٰـ]*/g)||[]).length:0, act=()=>P.find(p=>!p.done&&p.l.length<MAXL), show=p=>{ p.w.textContent=p.l.join(''); };   // 2026-11-16 (Ahmed): ONE writing line per place, the chosen letters stand on it (never fixed boxes: the number of letters changes with the child's word)
  const put=(g,p)=>{ if(!p||p.done||p.l.length>=(PW?pwN(p):MAXL)||qz.busy) return false; p.l.push(g); show(p); blip(520+p.l.length*60,.05);
    const lock=m=>{ p.done=true; p.k=m.k; p.wk=m.w; p.w.textContent=m.w; p.d.classList.add('got'); celebrate(p.d);
      /* Ahmed 2026-12-04 (Fix 17): the word the child formed is SAID once it is written (never before); the last one, then on to the next question */
      if(P.filter(x=>x.done).length>=need){ qz.busy=true; q.solved=true; const rn=qz.run; Promise.race([qSound(null,m.w),new Promise(r=>setTimeout(r,6000))]).catch(()=>{}).then(()=>{ if(rn!==qz.run||!inQ()) return; return qAdvance(rn,900); }); }
      else qSound(null,m.w); };
    if(PW){ const k=key(p.l.join('')), w=q.picWords[p.i].find(x=>key(x)===k); if(w) lock({k,w}); else if(p.l.length>=pwN(p)){ qxBad(p.d); setTimeout(()=>{ p.l=[]; show(p); },420); } return true; }
    const k=key(p.l.join('')), m=ok.find(o=>o.k===k&&!P.some(x=>x.done&&x.k===o.k));
    if(m) lock(m);
    else if(p.l.length>=2&&!P.some(x=>x.done&&x.k===k)&&DICT&&DICT.has(k)&&fits(p.l)){   // ANY real word the letters can make counts (every word of the Arabic data); wait a moment so a longer word can still be finished
      const was=p.l.join(''); setTimeout(()=>{ if(!p.done&&p.l.join('')===was&&!P.some(x=>x.done&&x.k===k)) lock({k,w:was}); },p.l.length>=MAXL?0:900); }
    else if(p.l.length>=MAXL){ qxBad(p.d); setTimeout(()=>{ p.l=[]; show(p); },420); }
    return true; };
  P.forEach(p=>{ p.c.onclick=e=>{ e.stopPropagation(); if(p.done||qz.busy) return; p.l=[]; show(p); }; });
  let drag=null;
  bank.addEventListener('pointerdown',e=>{ const t=e.target.closest('.qxtile'); if(!t||qz.busy) return; e.preventDefault(); hideHint();
    drag={t,x:e.clientX,y:e.clientY,moved:false,g:null}; try{ bank.setPointerCapture(e.pointerId); }catch(_){} });
  bank.addEventListener('pointermove',e=>{ if(!drag) return; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return;
    if(!drag.moved){ drag.moved=true; const g=el('div','qxtile ghost',`<span>${drag.t.dataset.g}</span>`); g.style.cssText='position:fixed;z-index:50;pointer-events:none;margin:0'; document.body.append(g); drag.g=g; }
    const r=drag.g.getBoundingClientRect(); drag.g.style.left=(e.clientX-r.width/2)+'px'; drag.g.style.top=(e.clientY-r.height*.8)+'px'; });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; if(d.g) d.g.remove(); if(e.type==='pointercancel') return;
    let p=null; if(d.moved){ const pad=14; p=P.find(x=>{ const r=x.d.getBoundingClientRect(); return e.clientX>r.left-pad&&e.clientX<r.right+pad&&e.clientY>r.top-pad&&e.clientY<r.bottom+pad; }); if(!p) return; }   // dropped elsewhere: it just goes back
    else if(PW) return;   // with pictures a tap does nothing: the child drags the letter onto the right picture's place
    else p=act();   // a tap goes to the first place that is not full / built
    if(!put(d.t.dataset.g,p)) qxBad(d.t); };
  bank.addEventListener('pointerup',end); bank.addEventListener('pointercancel',end);
}
QM.build={sheet:'box', noword:1, draw:qxBuild, help:(q,w)=>{   // Help: the next letter tile that the first unfinished place needs (a place that holds a wrong start: its × button lights)
  const key=t=>(t||'').replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا'), pl=$$('.qxbp',w), PW=q.pics&&q.picWords&&q.pics.length, tiles=$$('.qxbank .qxtile',w);
  const open=pl.filter(d=>!d.classList.contains('got')); if(!open.length) return []; const d=open[0], cur=key($('.qxbw',d).textContent);
  const done=pl.filter(x=>x.classList.contains('got')).map(x=>key($('.qxbw',x).textContent));
  const cands=PW?(q.picWords[pl.indexOf(d)]||[]).map(key):(q.words||[]).map(key).filter(k=>!done.includes(k));
  const c=cands.find(k=>k.startsWith(cur)&&k.length>cur.length); if(!c) return cur?[$('.qxbx',d)].filter(Boolean):[];
  return tiles.filter(t=>key(t.dataset.g)===c[cur.length]).slice(0,1); }};
/* ring     = "listen and CIRCLE THE LETTER inside the word" (booklet ex 11): the word stands whole (joined letters, THE word component); the child taps a letter of it, and a right one gets a circle drawn round it. Every place of the letter must be circled (a word with the letter twice needs both). A wrong letter shakes.
   (Circle the WHOLE word that has the letter = type `circle`; circle the LETTER inside one word = this one.)
   item: {word:"تُوت", letter:"ت" (marks ignored), audio} */
/* the pink circle round a tapped letter: measured from the letter's real glyph box (diacritics included), drawn on top and centred on it */
function qxRingMark(wd,l){ const tn=l.firstChild; if(!tn) return; const r=document.createRange(); r.selectNodeContents(l); const rs=[...r.getClientRects()].filter(x=>x.width>0); if(!rs.length) return;
  /* Ahmed 2026-12-04: the ring is TIGHT round this one letter with its haraka: the box comes from the letter's real ink (canvas text metrics: base + mark above/below) and its own width, never a fixed size */
  const b=wd.getBoundingClientRect(), x=rs[0], cs=getComputedStyle(l), fs=parseFloat(cs.fontSize)||40;
  let top=x.top, bot=x.bottom; try{ const cv=qxRingMark.cv||(qxRingMark.cv=document.createElement('canvas').getContext('2d')); cv.font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`; cv.direction='rtl';
    const m=cv.measureText(l.textContent), fa=m.fontBoundingBoxAscent||fs*.9, fd=m.fontBoundingBoxDescent||fs*.4, base=x.top+(x.height-(fa+fd))/2+fa; top=base-m.actualBoundingBoxAscent; bot=base+m.actualBoundingBoxDescent; }catch(e){}
  const inkH=Math.max(bot-top,fs*.5), w=Math.min(x.width,fs*1.1), d=Math.max(w,inkH)*1.08+fs*.12, cx=x.left+x.width/2-b.left, cy=(top+bot)/2-b.top;
  const c=el('i','qxring'); c.style.cssText=`left:${cx-d/2}px;top:${cy-d/2}px;width:${d}px;height:${d}px;font-size:${fs}px`; wd.append(c); }
function qxRing(box,q,s,run){
  const wd=wsFill(el('b','qxw'),q.word,{letters:true}), L=$$('.lt',wd), want=l=>sameLetter(arBase(l.textContent),q.letter); wd.classList.add('ring'); box.append(wd);
  L.forEach(l=>l.addEventListener('click',()=>{ if(qz.busy||l.classList.contains('rung')) return; if(!want(l)) return qxBad(l);
    l.classList.add('rung'); qxRingMark(wd,l); blip(560+$$('.rung',wd).length*60,.05); if(L.every(x=>!want(x)||x.classList.contains('rung'))) qxWin(wd,q,1500); }));
}
QM.ring={sheet:'box', noword:1, draw:qxRing, help:(q,w)=>$$('.qxw.ring .lt',w).filter(l=>sameLetter(arBase(l.textContent),q.letter)&&!l.classList.contains('rung')).slice(0,1)};

/* ringword = "listen, then CIRCLE THE WORD in the sentence that fits the question" (assessments book u2l1 p30 ex 1: "هات من العبارة: كلمة بها حرف (د)"): the question line (`ask`) stands on top, the WHOLE sentence below with every word its own tap target (each word is THE word component); a right word gets a circle round it; a wrong word shakes. Any word that fits is accepted (the book leaves the blank free). One item = one question about the sentence; the next item asks again about the same sentence.
   (Circle a LETTER inside one word = `ring`; circle a whole picture/word on a board = `circle`.)
   item: {word:"the sentence", ask:"كَلِمَةٌ بِهَا حَرْفُ (د)", letter:"د" (a word containing it, marks ignored) | prefix:"ال" (a word starting with it), audio:"the sentence read aloud"} */
const qxRwBase=w=>arBase(String(w).replace(/[«»،.؟!:]/g,''));
const qxRwFits=(q,w)=>{ const b=qxRwBase(w); return q.prefix?b.startsWith(arBase(q.prefix)):glyphs(b).some(g=>sameLetter(g,q.letter)); };
function qxRingWord(box,q,s,run){
  if(q.ask) box.append(el('div','qxask',q.ask));
  const sen=el('div','qxsent');
  String(q.word).split(/\s+/).filter(Boolean).forEach(w=>{ const wd=wsWord(w,{}); wd.classList.add('qxcw'); sen.append(wd);
    wd.addEventListener('click',()=>{ if(qz.busy||wd.classList.contains('rung')) return; if(!qxRwFits(q,w)) return qxBad(wd);
      wd.classList.add('rung'); blip(620,.05); qxWin(wd,q,1500); }); });
  box.append(sen);
}
QM.ringword={sheet:'box', noword:1, draw:qxRingWord, help:(q,w)=>$$('.qxcw',w).filter(x=>qxRwFits(q,x.textContent)).slice(0,1)};

/* split    = "analyse the word into syllables (or letters)" (book booklet ex "حلل"): the WHOLE word is written JOINED on top (one connected word, not letter cards; every letter in it is draggable); below, ONE place per part with a "/" between the parts, each place has one box per letter. The child DRAGS the letters one by one from the word into the boxes (a tap does nothing); a wrong letter goes back (shake), a drop elsewhere just goes back. Done when every box is filled. Mouse + touch.
   item: {word:"كِتَاب", parts:["كِ","تَا","ب"]}  (the parts joined = the word; one letter = a letter + its marks) */
function qxSplit(box,q,s,run){
  const GL=/[^ً-ْٰـ][ً-ْٰـ]*/g, letters=q.word.match(GL)||[];
  const bank=el('b','qxjoin qxsword'), line=el('div','qxline'); letters.forEach((g,i)=>{ const t=el('span','qxl',qxJz(letters,i)); t.dataset.g=g; bank.append(t); });   // the word written joined; every letter can be dragged out of it
  bank.style.setProperty('--n',letters.length); line.append(bank);
  const row=el('div','qxsplit'), P=[];
  q.parts.forEach((pt,k)=>{ if(k) row.append(el('span','qxsl','/')); const g=pt.match(GL)||[], d=el('div','qxsy'), cells=g.map(()=>{ const c=el('span','qxbc'); d.append(c); return c; }); row.append(d); P.push({d,g,cells,n:0}); });
  box.append(line,row); qxOneLine(row,box);
  const total=P.reduce((a,p)=>a+p.g.length,0); let filled=0;
  const put=(t,p)=>{ if(!p||qz.busy||t.classList.contains('used')) return false; if(p.n>=p.g.length||p.g[p.n]!==t.dataset.g) return false;
    const c=p.cells[p.n++]; c.textContent=t.dataset.g; c.classList.add('on'); t.classList.add('used'); blip(520+filled*50,.05); filled++;
    if(p.n===p.g.length) p.d.classList.add('got');
    if(filled>=total) qxWin(row,q,1700); return true; };
  let drag=null;
  bank.addEventListener('pointerdown',e=>{ const t=e.target.closest('.qxl'); if(!t||qz.busy||t.classList.contains('used')) return; e.preventDefault(); hideHint();
    drag={t,x:e.clientX,y:e.clientY,moved:false,g:null}; try{ bank.setPointerCapture(e.pointerId); }catch(_){} });
  bank.addEventListener('pointermove',e=>{ if(!drag) return; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return;
    if(!drag.moved){ drag.moved=true; const g=el('div','qxtile ghost',`<span>${drag.t.dataset.g}</span>`); g.style.cssText='position:fixed;z-index:50;pointer-events:none;margin:0'; document.body.append(g); drag.g=g; drag.t.classList.add('lift'); }
    const r=drag.g.getBoundingClientRect(); drag.g.style.left=(e.clientX-r.width/2)+'px'; drag.g.style.top=(e.clientY-r.height*.8)+'px'; });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; if(d.g) d.g.remove(); d.t.classList.remove('lift'); if(e.type==='pointercancel') return;
    if(!d.moved){ const p=P.find(x=>x.n<x.g.length); if(!p||!put(d.t,p)) qxBad(d.t); return; }   // a TAP puts the letter in the next empty cell, in order (first syllable first); a wrong letter goes back + shake. Dragging still works.
    const pad=14, p=P.find(x=>{ const r=x.d.getBoundingClientRect(); return e.clientX>r.left-pad&&e.clientX<r.right+pad&&e.clientY>r.top-pad&&e.clientY<r.bottom+pad; });
    if(!p) return;   // dropped elsewhere: it just goes back
    if(!put(d.t,p)) qxBad(d.t); };
  bank.addEventListener('pointerup',end); bank.addEventListener('pointercancel',end);
}
QM.split={sheet:'box', noword:1, draw:qxSplit, help:(q,w)=>{   // Help: the letter the next empty box needs lights in the word
  const GL=/[^ً-ْٰـ][ً-ْٰـ]*/g, grp=$$('.qxsy',w); for(let k=0;k<grp.length;k++){ const cs=$$('.qxbc',grp[k]), n=cs.filter(c=>c.classList.contains('on')).length; if(n<cs.length){ const g=(q.parts[k].match(GL)||[])[n]; return $$('.qxsword .qxl:not(.used)',w).filter(t=>t.dataset.g===g).slice(0,1); } } return []; }};

/* ---- Booklet / Kursbuch types tap, draw, paint (German; exactly as printed in the book) ----
   They are NOT a second renderer and NOT a "box" page: each one rides the ONE question frame of `choice` (frame:'choice' -> data-type="choice": header row + label,
   question line .qword, the picture in the shared picture zone .qpic.one, answers row, side lanes), so every layout fix of that frame applies to them too (Ahmed 2026-12-10).
   tap   "Wo ist Kuchen hier?": the scene is the framed picture; item.hot = [[x,y,w,h]...] in % of the picture = the right places; a tap inside = star, a tap outside = wrong shake.
   draw  "Zeichne hier!" / labyrinth: the child draws with a finger on a canvas over item.scene (or an empty framed box). item.goal=[x,y,w,h]% finishes when the line reaches it; with no goal a round check button finishes.
   paint the colouring caterpillar: item.parts = [{n,col,say,audio}]; the line says which part gets which colour; tap that part (others shake). */
function qxFrameLine(q){ const b=$('.qword b'); if(!b) return null; b.className='qsent'; b.textContent=''; b.dir='ltr'; const a=el('span','qask'); b.append(a); if(q.ask) qToks(a,q.ask); return a; }   // the question line of the choice frame (never the answer)
function qxScene(play,src){ const p=el('div','qpic one qscene'); p.dataset.noswipe=1; if(src){ const im=el('img','',''); im.alt=''; im.draggable=false; im.src=R_Q(src); p.append(im); } else p.append(el('div','qblankbox')); p.append(el('span','qmark')); play.append(p); return p; }
const qxArea=p=>{ const im=$('img',p)||$('.qblankbox',p); return im?{l:im.offsetLeft+im.clientLeft,t:im.offsetTop+im.clientTop,w:im.clientWidth,h:im.clientHeight}:{l:0,t:0,w:0,h:0}; };   // the picture's own box inside the zone
const qxBadShake=p=>{ blip(220,.08); qBad(p); };
function qxTap(play,ans,q){
  qxFrameLine(q); const run=qz.run, pic=qxScene(play,q.scene), im=$('img',pic); let done=false;
  pic.addEventListener('pointerdown',e=>{ if(done||qz.busy||run!==qz.run) return; const r=im.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return;
    const x=(e.clientX-r.left-im.clientLeft)/im.clientWidth*100, y=(e.clientY-r.top-im.clientTop)/im.clientHeight*100, h=(q.hot||[]).find(a=>x>=a[0]&&x<=a[0]+a[2]&&y>=a[1]&&y<=a[1]+a[3]);
    if(!h) return qxBadShake(pic); done=true; q.solved=true; const A=qxArea(pic); (q.hot||[]).forEach(a=>{ const d=el('i','qxtaph'); d.style.cssText=`left:${A.l+a[0]*A.w/100}px;top:${A.t+a[1]*A.h/100}px;width:${a[2]*A.w/100}px;height:${a[3]*A.h/100}px`; pic.append(d); }); qxWin(pic,q,1800); });
}
function qxDraw(play,ans,q){
  qxFrameLine(q); const run=qz.run, pic=qxScene(play,q.scene), box=$('img',pic)||$('.qblankbox',pic); if(!q.scene) box.style.aspectRatio=q.ratio||'3 / 2';
  const cv=el('canvas','qxdcv'); pic.append(cv); let done=false, pen=null, any=false;
  const cols=q.colours||(q.goal?['#222']:['#e5484d','#2d7ff9','#2fa84f','#f5a623','#222']); let col=cols[0];
  if(cols.length>1){ const pal=el('div','qxdpal'); cols.forEach((c,k)=>{ const b=el('button','qxdc'+(k?'':' on')); b.type='button'; b.style.background=c; b.onclick=()=>{ col=c; $$('.qxdc',pal).forEach(x=>x.classList.toggle('on',x===b)); }; pal.append(b); }); ans.append(pal); }
  const fit=()=>{ const A=qxArea(pic); if(!A.w) return; cv.style.cssText=`left:${A.l}px;top:${A.t}px;width:${A.w}px;height:${A.h}px`; if(cv.width===Math.round(A.w)&&cv.height===Math.round(A.h)) return; const keep=any?cv.toDataURL():null; cv.width=Math.round(A.w); cv.height=Math.round(A.h); if(keep){ const i=new Image(); i.onload=()=>cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height); i.src=keep; } };
  new ResizeObserver(fit).observe(pic); if(box.tagName==='IMG') box.addEventListener('load',fit); fit();
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; };
  const inGoal=e=>{ if(!q.goal) return false; const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*100, y=(e.clientY-r.top)/r.height*100, g=q.goal; return x>=g[0]&&x<=g[0]+g[2]&&y>=g[1]&&y<=g[1]+g[3]; };
  const win=()=>{ if(done) return; done=true; q.solved=true; qxWin(pic,q,1800); };
  cv.addEventListener('pointerdown',e=>{ if(done||qz.busy||run!==qz.run) return; e.preventDefault(); hideHint(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} pen=pt(e); any=true; const c=cv.getContext('2d'); c.fillStyle=col; c.beginPath(); c.arc(pen[0],pen[1],cv.width/150+1.5,0,7); c.fill(); });
  cv.addEventListener('pointermove',e=>{ if(!pen||done) return; const c=cv.getContext('2d'), p=pt(e); c.strokeStyle=col; c.lineWidth=cv.width/75+3; c.lineCap=c.lineJoin='round'; c.beginPath(); c.moveTo(pen[0],pen[1]); c.lineTo(p[0],p[1]); c.stroke(); pen=p; if(inGoal(e)) win(); });
  const up=()=>{ pen=null; }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  const bar=el('div','qxdbar'); const clr=el('button','qxdbtn qxdclr','↺'); clr.type='button'; clr.setAttribute('aria-label','Clear'); clr.onclick=()=>{ if(done) return; cv.getContext('2d').clearRect(0,0,cv.width,cv.height); any=false; }; bar.append(clr);
  if(!q.goal){ const ok=el('button','qxdbtn qxdok','✓'); ok.type='button'; ok.setAttribute('aria-label','Done'); ok.onclick=()=>{ if(any) win(); else qxBadShake(pic); }; bar.append(ok); }
  ans.append(bar);
}
function qxPaint(play,ans,q){
  const P=q.parts, n=P.length, line=qxFrameLine(q), run=qz.run, pic=el('div','qpic one qscene'); pic.dataset.noswipe=1; play.append(pic);
  const NS='http://www.w3.org/2000/svg', cols=5, R=31, GAP=70, svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','qxps'); svg.setAttribute('viewBox','0 0 430 185');
  const pos=k=>{ const r=k<cols?0:1, c=r?(2*cols-1-k):k; return [104+c*GAP, 46+r*82+(c%2?8:0)]; };   // two rows like the book: left to right, then back
  const head=document.createElementNS(NS,'g'); head.innerHTML='<circle cx="42" cy="50" r="38" fill="#fff" stroke="#222" stroke-width="4"/><circle cx="30" cy="40" r="6" fill="#222"/><circle cx="54" cy="40" r="6" fill="#222"/><path d="M26 62 Q42 80 60 62" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>'; svg.append(head);
  const segs=P.map((p,k)=>{ const g=document.createElementNS(NS,'g'), [x,y]=pos(k); g.setAttribute('class','qxpg'); g.innerHTML=`<circle cx="${x}" cy="${y}" r="${R}" class="qxpc" stroke-width="4"/><text x="${x}" y="${y+10}" text-anchor="middle" class="qxpn">${p.n}</text>`; svg.append(g); return g; });
  pic.append(svg); let i=0, busy=false;
  const show=()=>{ const p=P[i]; q.ask=p.say; q.askAudio=p.audio; line.textContent=''; qToks(line,p.say); const w=$('.qword'); if(w) deArLine(w,p.say,{mode:'in',cls:'deal-q'}); requestAnimationFrame(qFitAsk); };   // the line the child must follow; its clip is the question (read after the head by the frame, then at every step below)
  show();
  segs.forEach((g,k)=>g.addEventListener('pointerdown',e=>{ e.preventDefault(); if(qz.busy||busy||i>=n||run!==qz.run) return;
    if(k!==i){ blip(220,.08); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); return; }
    const c=g.firstChild; c.style.fill=P[i].col; g.classList.add('got'); blip(560+i*40,.05); i++;
    if(i>=n){ q.solved=true; line.textContent=''; qxWin(pic,q,1800); } else setTimeout(()=>{ if(run!==qz.run) return; show(); if(q.askAudio) qSound(R_Q(q.askAudio),q.ask); },350); }));
}
QM.tap={sheet:'word', frame:'choice', word:()=>'', draw:qxTap, help:(q,w)=>[$('.qpic.one',w)]};
QM.draw={sheet:'word', frame:'choice', word:()=>'', draw:qxDraw, help:(q,w)=>[$('.qpic.one',w)]};
QM.paint={sheet:'word', frame:'choice', word:()=>'', draw:qxPaint, help:(q,w)=>$$('.qxpg:not(.got)',w).slice(0,1)};
;
/* ===== js/quiz-al.js ===== */
/* ENGLISH AL — box models for the Lesson tab (the book's pages, one after another) and the Booklet tab (QM in quiz.js, drawn through qxGo; same sheet, stars and arrows). They read themselves (own:1).
   Content: data/en-al/<lesson>/questions.json, sets "book":"lesson" (Lesson tab) or "book":"booklet" (Booklet tab). Other types (pick, yesno, link, circle, tick, type ...) work as in quiz.js.
   explain = one book page as a part. item: {pics:[..], labels:[{w:"dad", at:[x%,y%]}] (word chips on the first picture), lines:[{t:"text", a:"audio", cls:"red|blue|head|note|sm"}],
             table:{title, rows:[[{t,a},{t,a}],..]}}. Every word of a line is tappable (that word alone is read). Listen reads the page; when all lines were heard the star comes and the green arrow glows.
   mcq     = a sentence (or a picture) with a blank "____" and 2-4 options: item {stem, options:[..], answer:index, word: the solved sentence, audio: solved sentence, parts:[before,after] (audio of the stem read as a question), pic?}
   cloze   = a text with blanks [[answer]] and a word bank: item {text, bank:[..], audio: whole text read once solved}
   order   = words / chunks as tiles, tap them in the right order: item {chunks:[..in order..], end:".", audio} */
// alSlug / alClean / alWordSrc / alToks (tappable words) are SHARED: js/quiz.js (qToks)
const alStar=()=>{ const d=$(`.qdots i[data-i="${qz.i}"]`); if(d&&d.classList.contains('got')) return carFrac((qz.i+1)/qz.list.length); qStar(); };
const alNextGo=()=>{ if(qz.i+1<qz.list.length) qGo(qz.i+1); else award(LESSON.id,qKey()); };

/* ---------- explain ---------- */
function alExplain(box,q,s,run){
  const pg=el('div','alpage'+((q.pics||[]).length?' haspic':'')+(q.pics&&q.pics.length>1?' multi':'')+(q.pics&&q.pics.length>4?' many':'')+(q.table?' hastable':'')+(!(q.lines||[]).length&&!q.table?' notext':'')); box.append(pg);
  const labs=[];   // word chips on the pictures (labels: {w, at:[x%,y%], p: picture index}) and captions under them (caps: [word..]); a tap reads that word
  const chip=(cls,w,host,at)=>{ const b=el('button',cls,w); if(at){ b.style.left=at[0]+'%'; b.style.top=at[1]+'%'; } host.append(b); const id='L:'+w+labs.length; labs.push({b,w,id});
    b.addEventListener('click',async e=>{ e.stopPropagation(); hideHint(); vStop(); tok++; b.classList.add('lit'); await qSound(alWordSrc(w),alClean(w)); b.classList.remove('lit'); heard(id); }); return b; };
  if((q.pics||[]).length){ const pc=el('div','alpics'); q.pics.forEach((p,k)=>{ const f=el('div','alfig'); const im=el('img','',''); im.src=p; im.alt=''; if(q.pics.length===1&&(q.lines||[]).length) im.addEventListener('load',()=>{ if(im.naturalWidth/im.naturalHeight>1.7) pg.classList.add('stack'); }); /* a wide picture (a comic strip) gets the full width, the text goes under it */ f.append(im); pc.append(f);
    (q.labels||[]).filter(lb=>(lb.p||0)===k).forEach(lb=>{ const b=chip('allabel',lb.w,f,lb.at); b.dataset.x=lb.at[0]; b.dataset.y=lb.at[1]; });
    if((q.labels||[]).some(lb=>(lb.p||0)===k)){ f.classList.add('haslab');
      // words stand OUTSIDE the picture (left / right gutter, like the book); a thin line runs from each word to its spot and ends in a small dot
      const NS='http://www.w3.org/2000/svg', sv=document.createElementNS(NS,'svg'); sv.setAttribute('class','allines'); f.append(sv);
      const place=()=>{ const fr=f.getBoundingClientRect(), ir=im.getBoundingClientRect(); if(!ir.width) return; sv.textContent='';
        const bs=$$('.allabel',f).map(b=>({b,w:b.offsetWidth,h:b.offsetHeight,tx:ir.left-fr.left+ir.width*b.dataset.x/100,ty:ir.top-fr.top+ir.height*b.dataset.y/100}));
        const gl=ir.left-fr.left, gr=fr.right-ir.right;
        bs.forEach(o=>o.side=(o.tx-gl)<ir.width/2?'L':'R');
        for(const side of ['L','R']){ const g=bs.filter(o=>o.side===side).sort((a,c)=>a.ty-c.ty); let prev=-1e9;
          g.forEach(o=>{ o.cy=Math.min(Math.max(o.ty,o.h/2+2),fr.height-o.h/2-2); if(o.cy-o.h/2<prev+3) o.cy=prev+3+o.h/2; prev=o.cy+o.h/2; });
          for(let i=g.length-1,top=fr.height-2;i>=0;i--){ if(g[i].cy+g[i].h/2>top) g[i].cy=top-g[i].h/2; top=g[i].cy-g[i].h/2-3; }
          g.forEach(o=>{ o.cx=side==='L'?Math.max(o.w/2+2,gl-8-o.w/2):Math.min(fr.width-o.w/2-2,(fr.width-gr)+8+o.w/2); o.b.style.left=o.cx+'px'; o.b.style.top=o.cy+'px';
            const x1=side==='L'?o.cx+o.w/2:o.cx-o.w/2, ln=document.createElementNS(NS,'line'), dt=document.createElementNS(NS,'circle');
            ln.setAttribute('x1',x1); ln.setAttribute('y1',o.cy); ln.setAttribute('x2',o.tx); ln.setAttribute('y2',o.ty); dt.setAttribute('cx',o.tx); dt.setAttribute('cy',o.ty); dt.setAttribute('r',3.5); sv.append(ln,dt); }); } };
      im.addEventListener('load',place); new ResizeObserver(place).observe(f); setTimeout(place,60); }
    if(q.caps&&q.caps[k]) chip('alcap',q.caps[k],f); });
    pg.append(pc); }
  const tx=el('div','altext'); pg.append(tx);
  const rows=[], need=new Set(), got=new Set(); let tok=0;
  const heard=k=>{ got.add(k); if(need.size&&[...need].every(x=>got.has(x))) done(); };
  const lightT=[]; const clearLit=()=>{ lightT.forEach(clearTimeout); lightT.length=0; $$('.alw.rd',tx).forEach(x=>x.classList.remove('rd')); };
  // the words of a line light up one by one while it is read (share of the line's length; the sound's own length from the playing buffer)
  const lightLine=async(row,pr)=>{ if(tx.classList.contains('alprose')){ const t0=row.offsetTop-tx.offsetTop; if(t0+row.offsetHeight>tx.scrollTop+tx.clientHeight||t0<tx.scrollTop) tx.scrollTo({top:Math.max(0,t0-8),behavior:'smooth'}); }   /* the text box scrolls to the line being read */
  const ws=$$('.alw',row); let d=0; for(let i=0;i<25&&!d;i++){ await new Promise(z=>setTimeout(z,24)); if(vs.src&&vs.src.buffer) d=vs.src.buffer.duration; }
    if(d&&ws.length){ const wt=ws.map(x=>x.textContent.length+1), tot=wt.reduce((u,v)=>u+v,0); let c=0; ws.forEach((x,k)=>{ const at=d*.97*c/tot*1000; c+=wt[k]; lightT.push(setTimeout(()=>{ $$('.alw.rd',tx).forEach(y=>y.classList.remove('rd')); x.classList.add('rd'); },at)); }); lightT.push(setTimeout(()=>ws.forEach(x=>x.classList.remove('rd')),d*1000)); }
    await pr; };
  const mk=(t,src,cls,host)=>{ const row=el('div','alline'+(cls?' '+String(cls).split(/\s+/).map(c=>'al-'+c).join(' '):''))   /* line styles get an al- prefix: a bare .note/.head would pick up the reading card's rules */; const p=el('p','altx'); alToks(p,t); row.append(p); host.append(row); if(!cls) host.append(' ');
    const id='T'+rows.length; need.add(id); const r={row,t,src,id}; rows.push(r);
    const go=async()=>{ if(!row.isConnected) return; const my=++tok; clearOn(); vStop(); row.classList.add('on'); await lightLine(row,qSound(src,t)); if(my===tok){ row.classList.remove('on'); heard(id); } };
    row.addEventListener('click',e=>{ if(e.target.closest('.alw')) return; go(); }); r.go=go; r.play=async()=>{ row.classList.add('on'); await lightLine(row,qSound(src,t)); row.classList.remove('on'); heard(id); }; return r; };
  const clearOn=()=>{ clearLit(); rows.forEach(r=>r.row.classList.remove('on')); };
  if((q.lines||[]).length&&!q.table) tx.classList.add('alprose');
  pg.addEventListener('pointerdown',e=>{ if(!e.target.closest('.alw,.alline')&&qz.list[qz.i]===q){ tok++; vStop(); clearOn(); } },true);   // a tap elsewhere stops the reading
  (q.lines||[]).forEach(l=>mk(l.t,l.a?R_Q(l.a):null,l.cls,tx));
  if(q.table){ const tb=el('div','altable'); if(q.table.title){ const h=el('div','althead'); alToks(h,q.table.title); tb.append(h); }
    const grid=el('div','altrows'); q.table.rows.forEach(r=>{ const rw=el('div','altrow'); r.forEach(c=>{ const cell=el('button','altcell'); alToks(cell,c.t); const id='T'+rows.length; need.add(id); const it={row:cell,t:c.t,src:c.a?R_Q(c.a):null,id}; rows.push(it);
        cell.addEventListener('click',async e=>{ if(e.target.closest('.alw')) return; const my=++tok; clearOn(); vStop(); cell.classList.add('on'); await qSound(it.src,c.t); if(my===tok){ cell.classList.remove('on'); heard(id); } });
        it.play=async()=>{ cell.classList.add('on'); await qSound(it.src,c.t); cell.classList.remove('on'); heard(id); }; rw.append(cell); }); grid.append(rw); }); tb.append(grid); tx.append(tb); }
  labs.forEach(l=>need.add(l.id));
  let playing=false, allGen=0; const setPl=on=>{ playing=on; const b=$('#rail .dash.go')||rail.firstElementChild; if(b){ const r=$('.rb',b), t=b.lastElementChild; if(r) r.innerHTML=on?ICON.stop:ICON.play; if(t) t.textContent=on?tr('Stop'):tr('Listen'); } };   // the Listen button is also Pause/Stop while the page is read (Ahmed 2026-11-15)
  listenRail({on:false,play:()=>{ hideHint(); all(); },again:()=>{ hideHint(); all(); },stop:()=>{ tok++; vStop(); clearOn(); setPl(false); }}); $('#lesson').classList.add('qrail');   // the shared Listen button, top right with the help buttons; the stars under the title move on
  function done(){ if(q._done) return; q._done=1; alStar(); }
  const all=async()=>{ const my=++tok; clearOn(); vStop(); const id=++allGen; setPl(true); try{ return await all0(my); } finally{ if(id===allGen) setPl(false); } };
  const all0=async my=>{ for(const r of rows){ if(my!==tok||qz.list[qz.i]!==q||!inQ()) return false; await r.play(); if(my!==tok) return false; await new Promise(z=>setTimeout(z,r.row.classList.contains('al-head')?300:450)); }
    for(const l of labs){ if(my!==tok||qz.list[qz.i]!==q||!inQ()) return false; l.b.classList.add('lit'); await qSound(alWordSrc(l.w),alClean(l.w)); l.b.classList.remove('lit'); heard(l.id); if(my!==tok) return false; await new Promise(z=>setTimeout(z,350)); } return my===tok; };
  box._after=async()=>{ if(!q._done){ const ok=await all(); next(ok); } };
  // Ahmed 2026-12-08: a teaching page that was read to its end by itself goes on to the next teaching page; the child's own move or any tap / Stop ends the automatic run
  function next(ok,again){ if(!ok||qz.manual) return; const run=qz.run, nx=qz.list[qz.i+1]; if(!nx||!nx.set||nx.set.type!=='explain'||qz.list[qz.i]!==q) return;
    setTimeout(()=>{ if(run!==qz.run||qz.manual||!inQ()||qz.list[qz.i]!==q) return; qGo(qz.i+1); },again?1200:1000); }
}

/* ---------- fixed passage over a question (reading comprehension) ---------- */
function alPassage(w,q){
  if(!q.set||!q.set.grp||q.set.type==='explain') return;
  const src=qz.list.find(x=>x.set&&x.set!==q.set&&x.set.type==='explain'&&x.set.grp===q.set.grp&&x.set.page===q.set.page); if(!src||!(src.lines||[]).length) return;
  const ps=el('div','alpassage'); w.classList.add('haspass'); w.prepend(ps);
  if((src.pics||[]).length){ const im=el('img','alpimg',''); im.src=src.pics[0]; im.alt=''; ps.append(im); }
  const tx=el('div','alptext'); ps.append(tx); const rows=[];
  src.lines.forEach(l=>{ const p=el('p','altx'+(l.cls==='head'?' alphead':'')); alToks(p,l.t); tx.append(p); rows.push({p,a:l.a?R_Q(l.a):null,t:l.t}); });
  const bt=el('button','qsay alsp alpplay',SAY_LN); bt.setAttribute('aria-label','Listen'); ps.append(bt); let gen=0;
  const stop=()=>{ gen++; vStop(); bt.classList.remove('on'); rows.forEach(r=>r.p.classList.remove('on')); };
  bt.addEventListener('click',async e=>{ e.stopPropagation(); hideHint(); if(bt.classList.contains('on')){ stop(); return; } stop(); const my=gen; bt.classList.add('on');
    for(const r of rows){ if(my!==gen) return; r.p.classList.add('on'); await qSound(r.a,r.t); r.p.classList.remove('on'); if(my!==gen) return; await new Promise(z=>setTimeout(z,350)); } if(my===gen) bt.classList.remove('on'); });
  w.addEventListener('pointerdown',e=>{ if(bt.classList.contains('on')&&!e.target.closest('.alpplay')) stop(); },true);
  const prev=qz.list[qz.i-1]; if(!(prev&&prev.set&&prev.set.grp===q.set.grp&&prev.set.type==='mcq')) q._passPlay=()=>{ if(!bt.classList.contains('on')) bt.click(); };   // the first question of the passage: the passage plays by itself, a pause button stops it
}

/* ---------- mistake: "Correct the mistake in each sentence." (Ahmed 2026-11-15) — the wrong sentence on top, under it two boxes: "Mistake" and "Correct word".
   The child TAPS a word of the sentence, or DRAGS it, into the Mistake box (a wrong word shakes); then types the correct word with the keyboard in the Correct word box.
   item {ask: "My dog are very playful.", word: "My dog is very playful." (the right sentence), audio: right sentence} — the wrong span is found by comparing ask and word. ---------- */
function alMistake(box,q,s,run){
  const w=el('div','almcq almistake'); w.dataset.noswipe=1; box.append(w); q.solved=false;   // the wrong word is DRAGGED: the page pager must not take that swipe (it jumped to the next question: Ahmed 2026-12-18)
  const core=t=>String(t).toLowerCase().replace(/[^a-z0-9'’]+/g,''), A=String(q.ask).split(/\s+/).filter(Boolean), B=String(q.word).split(/\s+/).filter(Boolean);
  let a0=0; while(a0<A.length&&a0<B.length&&core(A[a0])===core(B[a0])) a0++;
  let ea=A.length, eb=B.length; while(ea>a0&&eb>a0&&core(A[ea-1])===core(B[eb-1])){ ea--; eb--; }
  const wrongTxt=A.slice(a0,ea).join(' ').replace(/[.?!,]+$/,''), rightTxt=B.slice(a0,eb).join(' ').replace(/[.?!,]+$/,'');
  const st=el('div','alstem'); w.append(st); const p=el('p','altx almsent'); st.append(p);
  const slots=el('div','almslots'); w.append(slots);
  const mk=el('div','almslot'); mk.innerHTML='<small>Mistake</small>'; const mkv=el('b','almval almph','Drag the wrong word here'); mk.append(mkv);
  const cw=el('div','almslot off'); cw.innerHTML='<small>Correct word</small>'; const inp=el('input','almin'); inp.type='text'; inp.autocomplete='off'; inp.autocapitalize='off'; inp.spellcheck=false; inp.disabled=true; cw.append(inp);
  slots.append(mk,cw);   // no ✓ button: the right word is checked as it is typed (Ahmed 2026-12-18)
  let found=false; const spans=[]; const M=w._mist={inp,spans,a0,rightTxt,found:false};
  const pick=(k,sp)=>{ if(qz.busy||q.solved||found) return;
    if(k<a0||k>=ea){ qxBad(sp); sp.classList.add('bad'); setTimeout(()=>sp.classList.remove('bad'),700); mk.classList.add('no'); setTimeout(()=>mk.classList.remove('no'),700); return; }
    found=true; M.found=true; hideHint(); spans.slice(a0,ea).forEach(x=>x.classList.add('wrong')); mkv.classList.remove('almph'); mkv.textContent=wrongTxt; mk.classList.add('got'); cw.classList.remove('off'); inp.disabled=false; setTimeout(()=>inp.focus(),50); };
  A.forEach((t,k)=>{ const sp=el('span','alw almw',t); spans.push(sp); p.append(k?' ':'',sp);
    let d=null, mv=false;
    sp.addEventListener('pointerdown',e=>{ if(qz.busy||q.solved||found||e.button>0) return; d={x:e.clientX,y:e.clientY,id:e.pointerId}; mv=false; });
    sp.addEventListener('pointermove',e=>{ if(!d||e.pointerId!==d.id) return;
      if(!mv&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){ mv=true; try{ sp.setPointerCapture(e.pointerId); }catch(_){} d.g=el('span','aldrag almdrag',t); document.body.append(d.g); hideHint(); }
      if(mv&&d.g){ d.g.style.left=e.clientX+'px'; d.g.style.top=e.clientY+'px'; const r=mk.getBoundingClientRect(); mk.classList.toggle('over',e.clientX>r.left-10&&e.clientX<r.right+10&&e.clientY>r.top-10&&e.clientY<r.bottom+10); } });
    const end=e=>{ if(!d||e.pointerId!==d.id) return; const g=d.g, over=mk.classList.contains('over'); d=null; mk.classList.remove('over'); if(g){ g.remove(); if(over) pick(k,sp); } };
    sp.addEventListener('pointerup',end); sp.addEventListener('pointercancel',e=>{ if(d&&d.g) d.g.remove(); mk.classList.remove('over'); d=null; });
    sp.addEventListener('click',()=>{ if(mv){ mv=false; return; } hideHint(); vStop(); qSound(alWordSrc(t.replace(/[^\w']+/g,'')),alClean(t)); pick(k,sp); }); });
  const check=async(typing)=>{ if(qz.busy||q.solved||!found) return; const v=core(inp.value);   // typing: called on every key: only the RIGHT word (or a too long wrong one) answers
    if(!v) return;
    if(v!==core(rightTxt)){ if(!typing||v.length>=core(rightTxt).length){ qxBad(cw); cw.classList.add('no'); setTimeout(()=>cw.classList.remove('no'),700); } return; }
    inp.disabled=true; q.solved=true; document.body.classList.remove('typing','kb'); inp.blur(); cw.classList.add('got'); inp.value=rightTxt;
    p.textContent=''; B.forEach((t,i)=>{ const sp=el('span','alw'+(i>=a0&&i<eb?' fixed':''),t); p.append(i?' ':'',sp); }); return qxWin(cw,q,q.winMs||2300); };
  inp.addEventListener('input',()=>check(true)); inp.addEventListener('keydown',e=>{ if(e.key==='Enter') check(false); });
  q.sayFn=async()=>{ vStop(); return qSound(q.solved?q.audio:null,q.solved?q.word:q.ask); };
  box._after=()=>{};
}

/* ---------- mcq ---------- */
/* tap the squares to count (Ahmed 2026-11-18): item.cells = [ [ [x,y,w,h] (fractions of the picture) in counting order ] per thing ]; tapping the next square of a thing numbers it 1, 2, 3 ...; the choices below still have to be answered */
function alCells(f,im,q){ const G=q.cells; if(!G||!G.length) return; const ov=el('div','alcells'); f.append(ov); const n=G.map(()=>0);
  const place=()=>{ ov.style.cssText=`left:${im.offsetLeft}px;top:${im.offsetTop}px;width:${im.offsetWidth}px;height:${im.offsetHeight}px`; };
  if(window.ResizeObserver) new ResizeObserver(place).observe(im); im.addEventListener('load',place); place();
  G.forEach((g,gi)=>g.forEach((c,ci)=>{ const b=el('button','alcell'); b.setAttribute('aria-label',String(ci+1)); b.style.cssText=`left:${c[0]*100}%;top:${c[1]*100}%;width:${c[2]*100}%;height:${c[3]*100}%`;
    b.addEventListener('click',()=>{ if(qz.busy) return; hideHint(); if(b.dataset.n) return; if(ci!==n[gi]) return qxBad(b); n[gi]++; b.dataset.n=n[gi]; b.innerHTML='<i>'+n[gi]+'</i>'; try{ blip(520+n[gi]*40,.05); }catch(e){} }); ov.append(b); })); }
function alMcq(box,q,s,run){
  const w=el('div','almcq'+(q.pics?' haspic':'')+(q.pics&&/(^|\/)(clock|hand)-/.test(String(q.pics[0]))?' clockq':'')); box.append(w);
  if(q.pics){ const pc=el('div','alpics'); q.pics.forEach((p,k)=>{ const f=el('div','alfig'); const im=el('img','',''); im.src=p; im.alt=''; qPicFit(im,(q.picsTall||[])[k]); im.addEventListener('load',()=>{ if(im.naturalHeight/im.naturalWidth>1.1) w.classList.add('chartq'); }); /* a tall picture = a chart/table: it gets the room, the choices get smaller (Ahmed 2026-11-14) */ f.append(im); if(k===0) alCells(f,im,q); if(q.caps&&q.caps[k]){ const c=el('button','alcap',q.caps[k]); c.onclick=()=>{ vStop(); c.classList.add('lit'); qSound(alWordSrc(q.caps[k]),q.caps[k]).then(()=>c.classList.remove('lit')); }; f.append(c); } pc.append(f); }); w.append(pc); }
  alPassage(w,q);   // reading comprehension: the passage of the same "grp" stays fixed on top, one question at a time (Ahmed 2026-11-15)
  const st=el('div','alstem'); w.append(st); let blank=null;
  const sp=el('button','qsay alsp',SAY_LN); sp.setAttribute('aria-label','Listen'); sp.onclick=()=>{ if(!qz.busy) q.sayFn(); };
  let stemT=String(q.stem), askT=q.ask;
  if(isAr()&&/^math/.test(SUBJECT.id)&&askT&&/^\s*[\d٠-٩]+\s*[+−\-]\s*[\d٠-٩]+\s*=\s*[؟?]\s*$/.test(askT)&&/^الإجابة:?\s*_{2,}\s*$/.test(stemT)){ stemT=askT.replace(/[؟?]\s*$/,'___').trim(); askT=null; }   // Arabic math: no big word "الإجابة", the number sentence itself is the big line (Ahmed 2026-11-18)
  let askEl=null; if(askT){ const a=el('p','alask',''); alToks(a,askT); st.append(a); askEl=a; }
  const p=el('p','altx'); if(!(q.noStem&&askEl)) st.append(p);   // noStem: the question is asked ONCE; the child answers with the choices straight away (Ahmed 2026-11-18) if(isAr()&&/^math/.test(SUBJECT.id)){ p.dir='rtl'; p.classList.add('mrtl'); }   // Arabic math: the number sentence and "الإجابة: __" read from the right (Ahmed 2026-11-14)
  /* word problems (task "Solve the problem." / "نحل المسائل."): the number sentence is HIDDEN until the Help bulb, so the child reads and understands the story first (Ahmed 2026-11-14). Same in English and Arabic math. */
  if(/^(Solve the problem|نحل المسائل)/.test(String(q.set.task||''))&&/\d\s*[+−\-]\s*\d\s*=/.test(String(q.stem))){ p.classList.add('eqhid'); q.eqHidden=true; }
  const word=(t,k)=>{ const sp=el('span','alw',t); sp.addEventListener('click',()=>{ hideHint(); vStop(); sp.classList.add('lit'); qSound(alWordSrc(t),alClean(t)).then(()=>sp.classList.remove('lit')); }); p.append(k?' ':'',sp); };
  stemT.split(/\s+/).filter(Boolean).forEach((t,k)=>{ const m=/^([^_]*)_{2,}([^_]*)$/.exec(t);
    if(m&&!blank){ blank=el('button','alblank','<i></i>'); if(k) p.append(' '); if(m[1]) p.append(m[1]); p.append(blank); if(m[2]) p.append(m[2]); blank.addEventListener('click',()=>q.sayFn&&q.sayFn()); }
    else word(t,k); });
  (q.noStem&&askEl?askEl:p).append(' ',sp);   // the small speaker straight AFTER the question text (reads the question only, never the answer)
  const say=q.optSay||q.options;
  const ops=el('div','alopts'+(q.options.some(o=>o.length>14)?' long':'')); w.append(ops);
  q.options.forEach((o,k)=>{ const b=qChBtn(o,qWords(q.options)); b.classList.add('alopt'); b.dataset.k=k;   // THE choice button (quiz.js qChBtn, look in css/qlayout.css)
    b.addEventListener('click',async()=>{ if(qz.busy||q.solved) return; hideHint();
      if(k!==q.answer){ qxBad(b); b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'),700); qSound(alWordSrc(say[k]),say[k]); return; }
      if(blank){ blank.classList.add('got'); blank.innerHTML=''; blank.textContent=o; }
      p.classList.remove('eqhid'); q.eqHidden=false; alHandDraw(w,q,o); qRing(b); $$('.alopt',ops).forEach(x=>x!==b&&x.classList.add('dim')); return qxWin(b,q,q.winMs||2300); });
    ops.append(b); });
  q.sayFn=async()=>{ vStop(); const ps=(q.parts||[]).map(R_Q); if(q.askAudio&&!q.solved) return qSound(R_Q(q.askAudio),q.stem);   // the question; once solved, audio = the sentence WITH its answer
    if(q.solved) return qSound(q.audio,q.word);   // solved: the whole sentence with its answer (Ahmed 2026-11-20: the speaker also replays after the answer)
    if(!ps.length){ const qt=q.ask||(/_/.test(String(q.stem))?'':q.stem); if(qt) return tts(qt,isAr()?'ar':'en',.75).catch(()=>{}); return; }   // unsolved and no question clip: NEVER the item's audio (it is the answer); the question text is read, a missing clip is listed in audio-requests (Ahmed 2026-11-20)
    for(let i=0;i<ps.length;i++){ if(qz.list[qz.i]!==q||q.solved) return; await qSound(ps[i],''); if(i<ps.length-1) await new Promise(z=>setTimeout(z,350)); } };
  box._after=()=>{ if(!qAuto(q)) return; if(q._passPlay) return qListenQ(q)?q._passPlay():undefined; return q.sayFn(); };   // the passage is CONTENT: it plays by itself only under a "Listen..." head, else on its speaker; the question after it is read   // the first question of a passage: the passage plays (never two sounds); later ones: the question itself plays   // the question is read only when the child taps the speaker; a fixed passage plays by itself when its first question opens
}

/* the passage is NOT read by itself (the child reads it, Marwa 2026-11-04); the small speaker AFTER the text reads it (tap while playing = stop).
   Any tap elsewhere, a slide change or a question change stops it, so two sounds never overlap. Used by cloze and underline. */
/* "Draw the long hand" (math u8, English + Arabic): the picture (hand-H-M.svg) shows only the short hand; the right answer DRAWS the long hand where the child chose, with the short hand and the centre dot on top (Ahmed 2026-11-14). */
function alHandDraw(w,q,o){ const m=q.pics&&/(^|\/)hand-(\d+)-(\d)\.svg/.exec(String(q.pics[0])), n=parseInt(typeof arDigitsBack==='function'?arDigitsBack(o):o,10), fg=$('.alfig',w); if(!m||!fg||!(n>=1&&n<=12)||$('.clkdraw',fg)) return;
  const h=+m[2], half=+m[3], la=(n%12)*30*Math.PI/180, sa=((h%12)+(half?.5:0))*30*Math.PI/180, pt=(a,r)=>`${(150+Math.sin(a)*r).toFixed(1)} ${(150-Math.cos(a)*r).toFixed(1)}`;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 300 300'); svg.setAttribute('class','clkdraw');
  svg.innerHTML=`<path d="M150 150 L${pt(la,112)}" stroke="#1E6FD0" stroke-width="7" stroke-linecap="round"/><path d="M150 150 L${pt(sa,76)}" stroke="#E5352B" stroke-width="10" stroke-linecap="round"/><circle cx="150" cy="150" r="9" fill="#333"/>`;
  fg.append(svg); svg.style.opacity=0; requestAnimationFrame(()=>{ svg.style.transition='opacity .35s'; svg.style.opacity=1; }); }
function alReplay(box,txt,q){
  const rp=el('button','qsay alsp alreplay',SAY_LN); rp.setAttribute('aria-label','Listen'); txt.append(' ',rp); let pt=0;
  const stopP=()=>{ pt++; vStop(); rp.classList.remove('on'); };
  const playP=async()=>{ stopP(); const my=pt; rp.classList.add('on'); await qSound(!q.solved&&q.askAudio?R_Q(q.askAudio):q.audio,''); if(my===pt) rp.classList.remove('on'); };   // unsolved cloze: askAudio = the passage with a pause at each blank (never the answers; tools/lessons/cloze_ask_audio.py)
  rp.addEventListener('click',e=>{ e.stopPropagation(); hideHint(); rp.classList.contains('on')?stopP():playP(); });
  box.addEventListener('pointerdown',e=>{ if(rp.classList.contains('on')&&!e.target.closest('.alreplay')) stopP(); },true);
  box._after=()=>{ if(qAuto(q)&&qListenQ(q)) playP(); };   // the passage is the question: the child reads it; the small speaker after it helps
}

/* ---------- cloze ---------- */
function alCloze(box,q,s,run){
  const w=el('div','alcloze'); box.append(w); q.solved=false;
  const ans=[]; const txt=el('p','altx'); w.append(txt);
  const sentences=String(q.text).split(/(\[\[.+?\]\])/);
  let n=0; sentences.forEach(seg=>{ const m=/^\[\[(.+?)\]\]$/.exec(seg);
    if(m){ ans.push(m[1]); const b=el('button','alblank',`<i></i>`); ++n; b.dataset.n=n-1; txt.append(b); }
    else seg.split(/(\s+)/).forEach(t=>{ if(!t) return; if(/^\s+$/.test(t)) return txt.append(' '); const sp=el('span','alw',t); sp.addEventListener('click',()=>{ hideHint(); vStop(); sp.classList.add('lit'); qSound(alWordSrc(t),alClean(t)).then(()=>sp.classList.remove('lit')); }); txt.append(sp); }); });
  if(alIsDe()) deArLine(txt,String(q.text).split('\n'),{mode:'in',lab:1,cs:1,cls:'deal-c'});   // German dialog: the Arabic lines under the text (toggle), one speaker reads them all
  const bank=el('div','albank'); const one=ans.length===1&&String(q.text).replace(/\[\[|\]\]/g,'').length<=90;   // Marwa 2026-11-04: ONLY a passage keeps the word choices pinned on top (text slides under them)
  if(one){ w.classList.add('one'); $$('.alblank small',txt).forEach(x=>x.remove()); w.append(bank); } else w.prepend(bank); let cur=0; const blanks=$$('.alblank',txt);
  const filled=new Set(); const firstOpen=()=>blanks.findIndex((b,k)=>!filled.has(k));
  const mark=()=>{ cur=firstOpen(); blanks.forEach((b,k)=>b.classList.toggle('cur',k===cur)); };
  // a chip fills a blank by a TAP (the first open blank) or by DRAGGING it onto any blank (Ahmed 2026-11-15)
  const tryFill=async(b,o,sy,idx)=>{ if(qz.busy||q.solved||b.classList.contains('used')||filled.has(idx)) return;
    if(o.toLowerCase()!==String(ans[idx]).toLowerCase()){ qxBad(b); b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'),700); qSound(alWordSrc(sy),sy); return; }
    const bl=blanks[idx]; filled.add(idx); bl.classList.add('got'); bl.innerHTML=''; bl.textContent=ans[idx]; if(!q.reuse) b.classList.add('used'); celebrate(bl); qSound(alWordSrc(sy),sy); mark();
    if(filled.size>=ans.length){ w.classList.add('solved'); q.solved=true; qz.busy=true; q.word=String(q.text).replace(/\[\[(.+?)\]\]/g,'$1'); const run0=qz.run; celebrate(txt); await qIdle(run0,4000); if(run0!==qz.run) return; await qSound(q.audio,q.word); return qAdvance(run0,600); } };
  q.bank.forEach((o,bk)=>{ const sy=(q.bankSay||q.bank)[bk]; const b=qChBtn(o,qWords(q.bank)); b.classList.add('alopt','alchip'); bank.append(b);   // THE choice button
    let drag=null, moved=false;
    b.addEventListener('pointerdown',e=>{ if(qz.busy||q.solved||b.classList.contains('used')||e.button>0) return; drag={x:e.clientX,y:e.clientY,id:e.pointerId}; moved=false; });
    b.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return;
      if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){ moved=true; try{ b.setPointerCapture(e.pointerId); }catch(_){} drag.g=b.cloneNode(true); drag.g.classList.add('aldrag'); { const cs=getComputedStyle(b); Object.assign(drag.g.style,{width:b.offsetWidth+'px',height:b.offsetHeight+'px',fontSize:cs.fontSize,fontFamily:cs.fontFamily,background:'#fff',border:'.14rem solid #5A3418',borderRadius:'999px',display:'grid',placeItems:'center',color:'#3a2410',margin:'0'}); } document.body.append(drag.g); b.classList.add('lifted'); hideHint(); }
      if(moved&&drag.g){ drag.g.style.left=e.clientX+'px'; drag.g.style.top=e.clientY+'px'; blanks.forEach(x=>{ const r=x.getBoundingClientRect(); x.classList.toggle('over',!x.classList.contains('got')&&e.clientX>r.left-10&&e.clientX<r.right+10&&e.clientY>r.top-14&&e.clientY<r.bottom+14); }); } });
    const end=e=>{ if(!drag||e.pointerId!==drag.id) return; const g=drag.g; drag=null; if(g){ g.remove(); b.classList.remove('lifted'); const hit=blanks.findIndex(x=>x.classList.contains('over')); blanks.forEach(x=>x.classList.remove('over')); if(hit>=0) tryFill(b,o,sy,hit); else if(moved) return; } };
    b.addEventListener('pointerup',end); b.addEventListener('pointercancel',e=>{ if(drag&&drag.g) drag.g.remove(); b.classList.remove('lifted'); blanks.forEach(x=>x.classList.remove('over')); drag=null; });
    b.addEventListener('click',()=>{ if(moved){ moved=false; return; } hideHint(); tryFill(b,o,sy,firstOpen()); }); });
  mark();
  // the passage reads itself when the question opens (whole text, no title, no gap); the small speaker AFTER the text reads it again.
  // Any tap elsewhere, a slide change or a question change stops it, so two sounds never overlap.
  alReplay(box,txt,q);
}


/* ---------- underline: "Read. Underline the words for ..." — the passage as plain text (reads itself, speaker after it); the child taps the words that are answers.
   item {text: "... a [[desk]] and a [[chair]] ...", audio: whole passage, pics?: [..]}. A right tap underlines the word and marks it right; a wrong tap = the wrong shake. All found = solved. ---------- */
function alUnderline(box,q,s,run){
  const w=el('div','alcloze alunder'); box.append(w); q.solved=false;
  if((q.pics||[]).length){ const pc=el('div','alpics'); q.pics.forEach(pp=>{ const f=el('div','alfig'); const im=el('img','',''); im.src=pp; im.alt=''; f.append(im); pc.append(f); }); w.append(pc); }
  const txt=el('p','altx'); w.append(txt); const goal=[]; let found=0;
  const say=(t)=>qSound(alWordSrc(t),alClean(t));
  String(q.text).split(/(\[\[.+?\]\])/).forEach(seg=>{ const m=/^\[\[(.+?)\]\]$/.exec(seg);
    if(m){ const sp=el('span','alw alans',''); m[1].split(/\s+/).forEach((t,k)=>{ if(k) sp.append(' '); sp.append(t); }); goal.push(sp); txt.append(sp); sp.addEventListener('click',async()=>{ if(q.solved||sp.classList.contains('right')) return; hideHint(); sp.classList.add('right'); celebrate(sp); found++; await say(m[1]);
        if(found>=goal.length&&!q.solved){ q.solved=true; qz.busy=true; const run0=qz.run; celebrate(txt); return qAdvance(run0,1000); } }); }
    else seg.split(/(\s+)/).forEach(t=>{ if(!t) return; if(/^\s+$/.test(t)) return txt.append(' '); if(!/[A-Za-z0-9]/.test(t)) return txt.append(t);
      const sp=el('span','alw',t); sp.addEventListener('click',()=>{ if(q.solved) return; hideHint(); qxBad(sp); sp.classList.add('bad'); setTimeout(()=>sp.classList.remove('bad'),700); say(t); }); txt.append(sp); }); });
  alReplay(box,txt,q);
}

/* ---------- order ---------- */
/* ---------- check: tick boxes next to words / sentences; item {words:[..], n:how many to tick, ok:[indices that are right] (omit = any), audio/word: read when done} ---------- */
function alCheck(box,q,s,run){
  const w=el('div','alcheck'); box.append(w); const picked=new Set(); const n=q.n||1;
  if(q.ask){ const a=el('p','alask',''); alToks(a,q.ask); w.append(a); }
  if((q.pics||[]).length){ const pc=el('div','alpics'); q.pics.forEach(pp=>{ const f=el('div','alfig'); const im=el('img','',''); im.src=pp; im.alt=''; f.append(im); pc.append(f); }); w.append(pc); }
  const list=el('div','alchecks'+(q.words.some(t=>t.length>16)?' long':'')); w.append(list);
  q.words.forEach((t,k)=>{ const b=el('button','alck',`<i></i><span></span>`); $('span',b).textContent=t; b.dataset.k=k; list.append(b);
    b.addEventListener('click',async()=>{ if(qz.busy||q.solved) return; hideHint(); vStop();
      if(q.ok&&!q.ok.includes(k)){ qxBad(b); b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'),700); qSound(q.audios?R_Q(q.audios[k]):alWordSrc(t),t); return; }
      if(picked.has(k)){ picked.delete(k); b.classList.remove('on'); return; }
      picked.add(k); b.classList.add('on'); await qSound(q.audios?R_Q(q.audios[k]):alWordSrc(t),t);
      if(picked.size>=n&&!q.solved){ q.solved=true; qz.busy=false; $$('.alck',list).forEach(x=>!x.classList.contains('on')&&x.classList.add('dim')); const run0=qz.run; celebrate(w); qz.busy=true; return qAdvance(run0,900); } }); });
  box._after=async()=>{ if(q.taskSay) await qSound(R_Q(q.taskSay),''); };
}

QM.explain={sheet:'box', own:1, draw:alExplain};
QM.mistake={sheet:'box', own:1, draw:alMistake,
  help:(q,w)=>{ const e=$('.almistake',w), m=e&&e._mist; return q.solved||!m?[]:[m.found?m.inp:m.spans[m.a0]]; },
  peek:(q,w)=>{ const e0=$('.almistake',w), m=e0&&e0._mist; if(!m||q.solved) return;   // Help: before the wrong word is found it lights; after, it WRITES the right word in the box (Ahmed 2026-12-18)
    if(!m.found){ const e=m.spans[m.a0]; e.classList.remove('qhl'); void e.offsetWidth; e.classList.add('qhl'); setTimeout(()=>e.classList.remove('qhl'),2000); return; }
    m.inp.value=m.rightTxt; m.inp.dispatchEvent(new Event('input',{bubbles:true})); }};
QM.mcq={sheet:'box', own:1, draw:alMcq, help:(q,w)=>[$$('.alopt',w)[q.answer]],
  // a hidden number sentence (word problem): the first Help shows it; the next Help lights the right answer as usual
  peek:(q,w)=>{ const t=$('.altx.eqhid',w); if(t){ t.classList.remove('eqhid'); q.eqHidden=false; return; }
    const e=$$('.alopt',w)[q.answer]; if(!e) return; e.classList.remove('qhl'); void e.offsetWidth; e.classList.add('qhl'); setTimeout(()=>e.classList.remove('qhl'),2000); }};
QM.cloze={sheet:'box', own:1, draw:alCloze, help:(q,w)=>{ const bl=$$('.alblank',w).find(b=>!b.classList.contains('got')); if(!bl) return []; const a=String((q.text.match(/\[\[(.+?)\]\]/g)||[])[+bl.dataset.n]||'').replace(/\[|\]/g,''); return $$('.alchip:not(.used)',w).filter(x=>x.textContent.toLowerCase()===a.toLowerCase()).slice(0,1); }};
QM.underline={sheet:'box', own:1, draw:alUnderline, help:(q,w)=>$$('.alans:not(.right)',w).slice(0,1)};
QM.check={sheet:'box', own:1, draw:alCheck, help:(q,w)=>{ const ok=q.ok||q.words.map((x,k)=>k); return $$('.alck',w).filter(x=>ok.includes(+x.dataset.k)&&!x.classList.contains('on')).slice(0,1); }};

/* ---------- Grammar tab: the lesson's grammar boxes (lesson.json "grammar":[{title, rows:[[{t,a},..],..]}]); tap a row to hear it, hear them all = star ---------- */
function showGrammar(){
  stage.innerHTML=''; setRail([]); $('#lesson').classList.add('qtab','gtab'); document.body.classList.remove('typing','kb');
  const G0=LESSON.grammar||[]; if(!G0.length) return showGarage();
  if(G0.some(g=>g.anim)) return gramAnim(G0.filter(g=>g.anim));   // animated grammar template: js/gramanim.js
  const wrap=el('div','quiz algram'); const sc=el('div','algscroll'); wrap.append(sc); stage.append(wrap);
  const R=p=>p, need=new Set(), got=new Set(); let tok=0;
  const heard=id=>{ got.add(id); if([...need].every(x=>got.has(x))&&!showGrammar.done){ showGrammar.done=1; award(LESSON.id,'grammar'); } };
  G0.forEach((g,gi)=>{ const card=el('div','algcard'); if(g.title){ const h=el('h3','algh'); alToks(h,g.title); card.append(h); }
    if(g.note){ const n=el('p','algn'); alToks(n,g.note); card.append(n); }
    (g.rows||[]).forEach((r,ri)=>{ const rw=el('div','algrow'+(r.length>1?' two':'')); r.forEach((c,ci)=>{ const id=`${gi}.${ri}.${ci}`; need.add(id); const b=el('button','algcell'+(c.cls?' '+c.cls:'')); alToks(b,c.t);
        b.addEventListener('click',async e=>{ if(e.target.closest('.alw')) return; const my=++tok; vStop(); $$('.algcell.on',wrap).forEach(x=>x.classList.remove('on')); b.classList.add('on'); await qSound(c.a?R(c.a):alWordSrc(c.t),c.t); if(my===tok){ b.classList.remove('on'); heard(id); } }); rw.append(b); }); card.append(rw); });
    sc.append(card); });
  showGrammar.done=!!(STARS[LESSON.id]&&STARS[LESSON.id].grammar);
  carFrac(0);
}
;
/* ===== js/dstory.js ===== */
/* GERMAN DIALOG STORY (type "dstory", Ahmed 2026-12-08): the book's dialog comic told as a real animated story. ONE page, several scenes; each scene is drawn live in SVG
   (the girl and the little dinosaur of the book, kitchen / room backgrounds, props), the lines appear INSIDE speech bubbles in the scene, the speaker's mouth moves while the line (Conrad) is read,
   then the next scene slides in by itself. Rail: Listen/Pause + Again. Swipe = previous / next scene (q.sl, same pager as the Q&A slides).
   set: {type:"dstory", task, taskAudio, book:"lesson", page, grp, items:[scene]}; scene: {bg:"fridge"|"room", girl:{x,pose:"hold"|"down"|"point",prop?:"salad|ice|choc|pizza",flip?,mood?},
   dino:{x,flip?,mood?,prop?,sit?}, table:{pizza:1}?, beats:[{who:"girl"|"dino", t:"text", a:"audio", at:[cx%,cy%], w?:max width %, m?:{girl:mood,dino:mood}}]}
   moods: happy (default) | sad | eek.  Characters are drawn only here: one look for the whole book. */
const DS_NS='http://www.w3.org/2000/svg';
const dsGirl=()=>`<g class="dsg">
 <g class="dsbody">
  <path d="M-25,-94 L-28,-9 L-4,-9 L-2,-94Z" fill="#2f6f6c"/><path d="M2,-94 L4,-9 L28,-9 L25,-94Z" fill="#2a6461"/>
  <rect x="-31" y="-10" width="28" height="11" rx="5.5" fill="#5b3a2a"/><rect x="3" y="-10" width="28" height="11" rx="5.5" fill="#5b3a2a"/>
  <g class="dsarmB"><path d="M-30,-136 Q-40,-124 -39,-114" stroke="#86b56b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M-39,-114 L-42,-96" stroke="#f1b79d" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="-42" cy="-91" r="8" fill="#f1b79d"/></g>
  <path d="M-31,-84 Q-36,-116 -31,-142 Q0,-153 31,-142 Q36,-116 31,-84 Q0,-78 -31,-84Z" fill="#86b56b"/><path class="dsfs" d="M-7,-110 L0,-125 L7,-110Z" fill="#3a9f90"/>
  <rect x="-8" y="-154" width="16" height="16" rx="6" fill="#e9a98e"/>
  <g class="dsarmF"><path d="M28,-136 Q40,-134 48,-130" stroke="#86b56b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M48,-130 L67,-120" stroke="#f1b79d" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="58" y="-129" width="6" height="12" rx="2.5" fill="#e8668a" transform="rotate(26 61 -123)"/>
   <g fill="#f1b79d" stroke="#f1b79d" stroke-linecap="round" stroke-width="4.6"><ellipse cx="73" cy="-117" rx="8" ry="7" stroke="none"/><path d="M76,-121 L84,-130 M77,-118 L87,-123 M77,-114 L87,-116 M74,-111 L82,-106 M70,-123 L69,-131" fill="none"/></g></g>
  <g class="dsarmP"><path d="M28,-136 Q40,-134 48,-130" stroke="#86b56b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M48,-130 L64,-121" stroke="#f1b79d" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="56" y="-129" width="6" height="12" rx="2.5" fill="#e8668a" transform="rotate(26 59 -123)"/><circle cx="70" cy="-118" r="7.5" fill="#f1b79d"/><path d="M72,-121 L92,-128" stroke="#f1b79d" stroke-width="5.2" stroke-linecap="round"/><path d="M69,-112 L75,-111 M66,-114 L73,-107" stroke="#e29a80" stroke-width="2" stroke-linecap="round"/></g>
  <g class="dsarmD"><path d="M28,-136 Q40,-124 39,-114" stroke="#86b56b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M39,-114 L42,-96" stroke="#f1b79d" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="42" cy="-91" r="8" fill="#f1b79d"/></g>
 </g>
 <g class="dshead">
  <path class="dspt" d="M-24,-206 C-50,-238 -82,-216 -72,-176 C-68,-160 -56,-152 -50,-160 C-60,-176 -54,-196 -32,-196Z" fill="#2a1d1d"/><path class="dspt" d="M-30,-210 C-54,-226 -72,-206 -64,-178 M-40,-200 C-58,-196 -62,-176 -56,-165" stroke="#4a342d" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect class="dspt" x="-35" y="-212" width="10" height="9" rx="3.5" fill="#e8668a" transform="rotate(-32 -30 -207)"/>
  <ellipse cx="-35" cy="-172" rx="6.5" ry="8.5" fill="#ecaa8f"/><ellipse cx="35" cy="-172" rx="6.5" ry="8.5" fill="#ecaa8f"/>
  <ellipse cx="0" cy="-176" rx="35.5" ry="36.5" fill="#f1b79d"/>
  <path d="M-38,-166 C-47,-228 47,-228 38,-166 L34,-176 Q32,-185 28,-189 Q8,-185 -8,-209 Q-22,-197 -32,-180 Q-36,-170 -38,-166Z" fill="#2a1d1d"/><path d="M-14,-205 Q8,-211 24,-199 M-30,-200 Q-34,-186 -36,-176" stroke="#4a342d" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>
  <g class="dsface">
   <circle cx="-23" cy="-158" r="6.5" fill="#f08f93" opacity=".5"/><circle cx="23" cy="-158" r="6.5" fill="#f08f93" opacity=".5"/>
   <g class="dseyes"><ellipse cx="-14" cy="-171" rx="8.2" ry="9.4" fill="#fff" stroke="#2a1d1d" stroke-width="1.5"/><ellipse cx="14" cy="-171" rx="8.2" ry="9.4" fill="#fff" stroke="#2a1d1d" stroke-width="1.5"/>
    <g class="dsp"><circle cx="-13" cy="-170" r="5.5" fill="#37a3c8"/><circle cx="-13" cy="-170" r="3" fill="#12202a"/><circle cx="-11" cy="-173" r="1.8" fill="#fff"/></g><g class="dsp"><circle cx="15" cy="-170" r="5.5" fill="#37a3c8"/><circle cx="15" cy="-170" r="3" fill="#12202a"/><circle cx="17" cy="-173" r="1.8" fill="#fff"/></g>
    <path d="M-23,-176 Q-14,-185 -5.5,-177 M-23,-176 l-3,-3" stroke="#2a1d1d" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M5.5,-177 Q14,-185 23,-176 M23,-176 l3,-3" stroke="#2a1d1d" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
   <path class="dsbr" d="M-23,-186 Q-14,-191 -6,-187 M6,-187 Q14,-191 23,-186" stroke="#2a1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
   <path d="M-2,-160 Q2,-156 6,-160" stroke="#cf8a72" stroke-width="2" fill="none" stroke-linecap="round"/>
   <g class="dsm" transform="translate(0,-148)"><path class="mc" d="M-9,0 Q0,9 9,0" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path class="mf" d="M-8,5 Q0,-3 8,5" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path class="mw" d="M-10,3 Q-5,-2 0,3 T10,3" stroke="#a5382f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path class="ms" d="M-10,-1 Q0,15 10,-1Z" fill="#8f2a2a" stroke="#a5382f" stroke-width="1.6" stroke-linejoin="round"/><path class="ms" d="M-5,6 Q0,2 5,6 Q0,10 -5,6Z" fill="#e8776f"/><ellipse class="mo" cx="0" cy="3" rx="7" ry="6.5" fill="#8f2a2a"/><ellipse class="mo" cx="0" cy="7" rx="3.8" ry="2.4" fill="#e8776f"/></g>
  </g>
  <g class="dsbk"><ellipse cx="0" cy="-179" rx="38.5" ry="40" fill="#2a1d1d"/><path d="M-10,-196 Q-18,-150 -7,-122 Q0,-116 7,-122 Q18,-150 10,-196Z" fill="#2a1d1d"/><path d="M-4,-176 Q-6,-150 -3,-128 M4,-176 Q6,-150 3,-128 M-22,-200 Q0,-212 22,-200" stroke="#4a342d" stroke-width="2" fill="none"/><rect x="-11" y="-206" width="22" height="10" rx="4.5" fill="#e8668a"/></g>
  <g class="dsoh"><path d="M30,-136 Q42,-146 28,-150" stroke="#86b56b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M28,-150 L10,-148" stroke="#f1b79d" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="5" cy="-148" r="8.5" fill="#f1b79d"/></g>
 </g></g>`;
const dsDino=()=>`<g class="dsd">
 <g class="dsbody">
  <path d="M-22,-30 Q-70,-12 -80,-34 Q-62,-24 -34,-44Z" fill="#e57d2e"/><path d="M-44,-30 Q-60,-22 -76,-30" stroke="#c9601a" stroke-width="3" fill="none"/>
  <ellipse cx="0" cy="-48" rx="36" ry="46" fill="#e8822f"/><ellipse cx="9" cy="-40" rx="21" ry="34" fill="#f8c978"/>
  <g fill="#c9601a" opacity=".85"><circle cx="-18" cy="-70" r="5"/><circle cx="-24" cy="-48" r="4.5"/><circle cx="-14" cy="-28" r="4"/><circle cx="-6" cy="-60" r="3.6"/></g>
  <g fill="#cf6a1d"><path d="M-30,-82 l-8,-12 l14,2z"/><path d="M-36,-62 l-12,-8 l14,-4z"/><path d="M-38,-42 l-13,-4 l12,-8z"/></g>
  <path d="M22,-34 Q40,-30 44,-16" stroke="#e8822f" stroke-width="11" fill="none" stroke-linecap="round" class="dsarmD"/>
  <g class="dsarmF"><path d="M22,-52 Q44,-62 58,-76" stroke="#e8822f" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="60" cy="-78" r="7" fill="#e8822f"/></g>
  <ellipse cx="12" cy="-4" rx="24" ry="7" fill="#d46f22"/>
 </g>
 <g class="dshead">
  <g fill="#cf6a1d"><path d="M-14,-132 l-4,-14 l12,6z"/><path d="M-2,-136 l0,-16 l10,10z"/></g>
  <ellipse cx="6" cy="-108" rx="32" ry="27" fill="#e8822f"/><ellipse cx="38" cy="-98" rx="25" ry="16" fill="#ee8c36"/>
  <circle cx="-6" cy="-116" r="4.4" fill="#c9601a" opacity=".9"/><circle cx="-14" cy="-102" r="3.6" fill="#c9601a" opacity=".9"/><circle cx="8" cy="-128" r="3.4" fill="#c9601a" opacity=".9"/>
  <ellipse cx="55" cy="-104" rx="2.6" ry="1.8" fill="#8a3d10"/>
  <g class="dseyes"><circle cx="20" cy="-116" r="10" fill="#fff"/><circle class="dsp" cx="23" cy="-115" r="5.2" fill="#2a1d1d"/><circle cx="25" cy="-117" r="1.8" fill="#fff"/></g>
  <path class="dsbr" d="M12,-130 Q20,-135 29,-130" stroke="#8a3d10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <g class="dsm" transform="translate(40,-90)"><path class="mc" d="M-16,0 Q-4,8 14,-2" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mf" d="M-14,4 Q-2,-4 14,3" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mw" d="M-16,3 Q-10,-3 -4,3 T8,3 T16,2" stroke="#8a3d10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <path class="mo" d="M-15,-1 Q0,16 15,-1Z" fill="#8a3d10"/><ellipse class="mo" cx="0" cy="7" rx="6" ry="3" fill="#e8776f"/><g class="dsteeth" fill="#fff" stroke="#c9b9a0" stroke-width=".5"><rect class="dstooth" x="-11" y="-1" width="5.5" height="5.4" rx="1.6"/><rect class="dstooth" x="-2.7" y="-1" width="5.5" height="5.4" rx="1.6"/><rect class="dstooth" x="5.5" y="-1" width="5.5" height="5.4" rx="1.6"/><path class="dstooth" d="M-9,6 l2.6,-5 l2.6,5z"/><path class="dstooth" d="M-1.3,8 l2.6,-5 l2.6,5z"/><path class="dstooth" d="M5,6 l2.6,-5 l2.6,5z"/></g></g>
 </g></g>`;
const dsDog=()=>`<g class="dsdg"><g class="dsbody">
  <g class="dswag"><path d="M-30,-44 Q-48,-62 -40,-80" stroke="#f4f1ea" stroke-width="9" fill="none" stroke-linecap="round"/></g>
  <rect x="-24" y="-24" width="9" height="24" rx="4" fill="#f4f1ea"/><rect x="14" y="-24" width="9" height="24" rx="4" fill="#f4f1ea"/>
  <ellipse cx="0" cy="-38" rx="34" ry="19" fill="#f4f1ea"/><ellipse cx="-12" cy="-44" rx="9" ry="7" fill="#26211f"/><ellipse cx="8" cy="-30" rx="7" ry="5" fill="#26211f"/><ellipse cx="-24" cy="-34" rx="5" ry="4" fill="#26211f"/></g>
 <g class="dshead"><circle cx="36" cy="-54" r="17" fill="#f4f1ea"/><ellipse cx="28" cy="-52" rx="7" ry="14" fill="#26211f" transform="rotate(12 28 -52)"/><ellipse cx="52" cy="-48" rx="11" ry="8" fill="#f4f1ea"/>
  <circle cx="60" cy="-50" r="3.4" fill="#26211f"/><circle cx="40" cy="-60" r="5.5" fill="#fff"/><circle cx="41" cy="-60" r="3" fill="#26211f"/><ellipse class="mo" cx="55" cy="-38" rx="5" ry="6" fill="#e8776f"/></g></g>`;
const DS_EX={
 egg:()=>`<g><path d="M-38,-4 Q-44,-40 -22,-50 L-14,-36 L-4,-52 L6,-36 L16,-52 Q40,-40 38,-4 Q0,14 -38,-4Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><circle cx="-20" cy="-14" r="5" fill="#e98b32"/><circle cx="10" cy="-8" r="5" fill="#e98b32"/><circle cx="26" cy="-24" r="4" fill="#e98b32"/></g>`,
 eggcrack:()=>`<g><path d="M-38,-4 Q-44,-40 -22,-50 L-14,-36 L-4,-52 L6,-36 L16,-52 Q40,-40 38,-4 Q0,14 -38,-4Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><path d="M-12,-46 L-4,-32 L-14,-24 L-2,-12 L-10,-2" fill="none" stroke="#8a7a60" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-24" cy="-14" r="5" fill="#e98b32"/><circle cx="16" cy="-8" r="5" fill="#e98b32"/><circle cx="28" cy="-24" r="4" fill="#e98b32"/></g>`,
 eggbot:()=>`<g><path d="M-40,-6 Q-46,-22 -32,-28 L-22,-14 L-12,-30 L0,-14 L12,-30 L22,-14 L32,-28 Q46,-22 40,-6 Q0,16 -40,-6Z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><circle cx="-22" cy="-8" r="4.5" fill="#e98b32"/><circle cx="14" cy="-4" r="4.5" fill="#e98b32"/></g>`,
 shells:()=>`<g fill="#f3efe6" stroke="#b9ad98" stroke-width="1.5"><path d="M0,0 l16,-5 l8,7 l-14,5z"/><path d="M60,6 l14,-4 l6,6 l-12,4z"/><path d="M-40,8 l12,-6 l8,6 l-12,4z"/></g>`,
 spider:()=>`<g class="dsspi"><path d="M0,-60 V0" stroke="#555" stroke-width="1.5"/><circle r="5" fill="#222"/><path d="M-4,-2 l-9,-6 M-4,0 l-11,0 M-4,2 l-9,6 M4,-2 l9,-6 M4,0 l11,0 M4,2 l9,6" stroke="#222" stroke-width="1.6" fill="none"/></g>`
};
// Kursbuch Modul 1 (Ahmed 2026-12-10): the dinosaur egg HATCHES one step per scene: whole -> first crack -> more cracks + chip -> Dino peeks -> shell opens -> Dino stands out. Origin = bottom centre of the egg.
const DS_EGGB='M0,-88 C26,-88 40,-52 40,-26 C40,-8 22,2 0,2 C-22,2 -40,-8 -40,-26 C-40,-52 -26,-88 0,-88Z', DS_EGGC='#e3eff2', DS_EGGS='#9fb4bc', DS_EGGD='#f2a24a';
const dsEggSpots=(skip)=>[[-18,-20,6],[12,-12,5.5],[24,-34,5],[-26,-44,4.5],[2,-52,5.5],[-6,-70,4],[16,-64,4]].filter(p=>!(skip&&p[1]<skip)).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${DS_EGGD}"/>`).join('');
const dsEggFull=()=>`<path d="${DS_EGGB}" fill="${DS_EGGC}" stroke="${DS_EGGS}" stroke-width="2.2"/>`+dsEggSpots()+`<ellipse cx="-18" cy="-58" rx="6" ry="14" fill="#fff" opacity=".55" transform="rotate(14 -18 -58)"/>`;
const DS_CRK1='M-4,-87 L4,-76 L-6,-66 L3,-55 L-5,-46', DS_CRK2='M13,-82 L6,-70 L17,-60 L8,-48 L16,-38', DS_CRK3='M-22,-72 L-12,-64 L-24,-54 L-14,-44';
const dsDHead=(r,look)=>`<g class="dsegh"><circle r="${r}" fill="#e8822f"/><g fill="#c9601a" opacity=".9"><circle cx="${-r*.45}" cy="${-r*.4}" r="${r*.13}"/><circle cx="${r*.5}" cy="${-r*.5}" r="${r*.11}"/><circle cx="${-r*.1}" cy="${-r*.78}" r="${r*.1}"/></g><g fill="#cf6a1d"><path d="M${-r*.5},${-r*.85} l-3,${-r*.4} l${r*.4},${r*.12}z"/><path d="M${r*.05},${-r*.98} l0,${-r*.42} l${r*.34},${r*.3}z"/></g>
  <g class="dsegeyes"><ellipse cx="${-r*.34}" cy="${-r*.05}" rx="${r*.26}" ry="${r*.3}" fill="#fff"/><ellipse cx="${r*.36}" cy="${-r*.05}" rx="${r*.26}" ry="${r*.3}" fill="#fff"/><circle cx="${-r*.34+look[0]}" cy="${-r*.03+look[1]}" r="${r*.14}" fill="#2a1d1d"/><circle cx="${r*.36+look[0]}" cy="${-r*.03+look[1]}" r="${r*.14}" fill="#2a1d1d"/><circle cx="${-r*.3+look[0]}" cy="${-r*.09+look[1]}" r="${r*.05}" fill="#fff"/><circle cx="${r*.4+look[0]}" cy="${-r*.09+look[1]}" r="${r*.05}" fill="#fff"/></g>
  <path d="M${-r*.22},${r*.42} Q0,${r*.56} ${r*.24},${r*.42}" stroke="#8a3d10" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="${-r*.06}" cy="${r*.2}" rx="2" ry="1.4" fill="#8a3d10"/><ellipse cx="${r*.14}" cy="${r*.2}" rx="2" ry="1.4" fill="#8a3d10"/></g>`;
const dsShellBot=(top)=>`<path d="M-40,${top} L-30,${top-12} L-20,${top+2} L-9,${top-14} L2,${top+1} L12,${top-13} L23,${top+2} L32,${top-11} L40,${top} L40,-26 C40,-8 22,2 0,2 C-22,2 -40,-8 -40,-26Z" fill="${DS_EGGC}" stroke="${DS_EGGS}" stroke-width="2.2" stroke-linejoin="round"/>`;
const dsCap=(w)=>`<path d="M${-w},0 L${-w*.7},-10 L${-w*.4},0 L${-w*.1},-12 L${w*.2},0 L${w*.5},-10 L${w*.75},0 L${w},2 C${w},-16 ${w*.5},-26 0,-26 C${-w*.5},-26 ${-w},-16 ${-w},0Z" fill="${DS_EGGC}" stroke="${DS_EGGS}" stroke-width="2" stroke-linejoin="round"/><circle cx="${-w*.35}" cy="-14" r="3.5" fill="${DS_EGGD}"/><circle cx="${w*.4}" cy="-10" r="3" fill="${DS_EGGD}"/>`;
Object.assign(DS_EX,{
 egg0:()=>`<g class="egw">`+dsEggFull()+`</g>`,
 egg1:()=>`<g class="egw egw1">`+dsEggFull()+`<path d="${DS_CRK1}" fill="none" stroke="#5f7078" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></g>`,
 egg2:()=>`<g class="egw egw2">`+dsEggFull()+`<path d="${DS_CRK1} M-5,-46 L-14,-38" fill="none" stroke="#5f7078" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="${DS_CRK2}" fill="none" stroke="#5f7078" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${DS_CRK3}" fill="none" stroke="#5f7078" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M-4,-87 L4,-76 L-6,-66 L3,-55" fill="none" stroke="#c9601a" stroke-width="1.2" opacity=".7"/><g class="dschip"><path d="M-6,-92 L6,-92 L10,-84 L-2,-80Z" fill="${DS_EGGC}" stroke="${DS_EGGS}" stroke-width="2"/></g></g>`,
 egg3:()=>`<g class="egw egw3"><path d="M-36,-30 Q-38,-14 -22,-4 Q0,6 22,-4 Q38,-14 36,-30Z" fill="#8a5a3a"/><g transform="translate(0,-56)">`+dsDHead(28,[0,-2.5])+`</g><g transform="translate(5,-80) rotate(-8)">`+dsCap(21)+`</g>`+dsShellBot(-46)+dsEggSpots(-40)+`</g>`,
 egg4:()=>`<g class="egw egw4"><path d="M-36,-30 Q-38,-14 -22,-4 Q0,6 22,-4 Q38,-14 36,-30Z" fill="#8a5a3a"/><g class="dsegarm"><ellipse cx="-31" cy="-34" rx="8" ry="6" fill="#e8822f"/><ellipse cx="31" cy="-34" rx="8" ry="6" fill="#e8822f"/></g><g transform="translate(0,-62)">`+dsDHead(31,[1.5,0])+`</g>`+dsShellBot(-30)+dsEggSpots(-26)+`<g class="dscapfly" transform="translate(-52,-100) rotate(-28)">`+dsCap(20)+`</g></g>`,
 egg5:()=>`<g><path d="M-40,-22 L-30,-34 L-19,-20 L-9,-35 L2,-21 L13,-34 L23,-20 L33,-32 L40,-22 L40,-18 C40,-4 22,2 0,2 C-22,2 -40,-4 -40,-18Z" fill="${DS_EGGC}" stroke="${DS_EGGS}" stroke-width="2.2" stroke-linejoin="round"/>`+dsEggSpots(-14)+`</g>`,
 shellhat:()=>`<g class="dshat">`+dsCap(20)+`</g>`,
 dhouse:()=>`<g><rect x="-34" y="-46" width="68" height="46" fill="#f7d6e0" stroke="#b86a86" stroke-width="2.2"/><path d="M-42,-46 L0,-82 L42,-46Z" fill="#d9436e" stroke="#9c2a4d" stroke-width="2.2" stroke-linejoin="round"/><rect x="-24" y="-36" width="16" height="16" fill="#fff6c8" stroke="#b86a86" stroke-width="2"/><rect x="8" y="-36" width="16" height="16" fill="#fff6c8" stroke="#b86a86" stroke-width="2"/><rect x="-6" y="-20" width="12" height="20" fill="#8a5a3a"/><rect x="-5" y="-96" width="9" height="20" fill="#b86a86"/></g>`,
 toyblocks:()=>`<g stroke="#4a3a2a" stroke-width="1.8"><rect x="0" y="-22" width="22" height="22" fill="#f2c94c"/><rect x="24" y="-22" width="22" height="22" fill="#3f8fc4"/><rect x="10" y="-44" width="22" height="22" fill="#d9436e"/></g>`,
 hnotes:()=>`<g font-family="Arial,sans-serif" font-weight="800" fill="#e8890c" stroke="#fff" stroke-width=".8"><text class="dsx-note" x="0" y="0" font-size="34">♪</text><text class="dsx-note n2" x="26" y="-12" font-size="26">♫</text><text class="dsx-note n3" x="-22" y="-8" font-size="28">♪</text></g>`,
 sparks:()=>`<g fill="#ffd84a" stroke="#e8a30c" stroke-width="1.2"><path class="dsx-note" d="M0,-8 l2.5,6 6,2.5 -6,2.5 -2.5,6 -2.5,-6 -6,-2.5 6,-2.5z"/><path class="dsx-note n2" transform="translate(34,-14)" d="M0,-6 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2z"/><path class="dsx-note n3" transform="translate(-30,-10)" d="M0,-6 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2z"/></g>`
});
// Kursbuch Modul 4 p25 panel 1: Jana peeks over the bed edge (cover hides her body), Dino lies in his blue blanket
Object.assign(DS_EX,{
 bedcover:()=>`<g><path d="M-4,8 Q30,-8 66,2 T140,6 L140,160 L-4,160Z" fill="#e8d96a" stroke="#c4b44a" stroke-width="2"/><path d="M-4,30 Q40,16 140,26 L140,160 L-4,160Z" fill="#c0404e"/><path d="M20,60 Q60,52 100,64" stroke="#a02f3c" stroke-width="3" fill="none"/></g>`,
 dblanket:()=>`<g><ellipse cx="0" cy="0" rx="58" ry="22" fill="#3a86c8" stroke="#2a669c" stroke-width="2"/><path d="M-40,-8 Q0,-20 40,-8" stroke="#2a669c" stroke-width="2.5" fill="none"/><ellipse cx="-50" cy="-8" rx="20" ry="11" fill="#fff" stroke="#c9d3da" stroke-width="2"/></g>`
});
// Kursbuch Modul 2 (colours): footprint trail (first n paws), rainbow, storm window
const DS_PAWC=['#d9363e','#f2d33a','#3f9a45','#2f7fc4','#ffffff','#f08a2c','#7a45a8','#9aa0a6'];
const dsPaw=(n)=>()=>`<g stroke="#4a3a2a" stroke-width="1.6">`+DS_PAWC.map((c,i)=>{ const on=i<n, f=on?c:'#ffffff', st=on?'':' opacity=".3" stroke-dasharray="3 3"'; return `<g transform="translate(${i*34},${i%2?5:-3})"${st}><ellipse rx="16" ry="7" fill="${f}"/><path d="M13,-5 l7,-2 M15,0 l8,0 M13,5 l7,2" fill="none" stroke="${on?c:'#4a3a2a'}" stroke-width="3.2" stroke-linecap="round"/></g>`; }).join('')+`</g>`;   // Kursbuch p13: ALL eight footprints stay visible, the colour appears where Dino has stepped
for(let n=1;n<=8;n++) DS_EX['paws'+n]=dsPaw(n);
DS_EX.rainbow=()=>['#d9363e','#f08a2c','#f2d33a','#3f9a45','#2f7fc4','#7a45a8'].map((c,i)=>`<path class="dsrb" d="M${-120+i*10},0 A${120-i*10},${120-i*10} 0 0 1 ${120-i*10},0" fill="none" stroke="${c}" stroke-width="10.5"/>`).join('');
DS_EX.storm=()=>`<g><rect x="150" y="16" width="70" height="80" fill="#3d4478"/><path d="M185,16 v80" stroke="#e8e0cf" stroke-width="3"/><path class="dsflash" d="M194,22 l-16,34 h13 l-9,32 l24,-42 h-14 l10,-24z" fill="#f6dc4a"/></g>`;
DS_EX.night=()=>`<rect x="-20" y="-30" width="440" height="340" fill="#2b2a78" opacity=".55"/>`;   // Kursbuch p16 panel 1: the storm night tints the whole picture

// Kursbuch Modul 4 (numbers): coloured numbers 1..n on the wall, hopscotch (chalk outdoors / blue pen indoors), card table, stone
const DS_NUMC=['#0d4a73','#f59a4a','#6bb37a','#0d8a96','#6bbfdc','#f26b6b','#f59a4a','#6bb37a','#f6b24a','#1b8fc0'];
const dsNums=(n)=>()=>DS_NUMC.slice(0,n).map((c,i)=>`<text x="${i*36}" y="0" font-family="'Arial Rounded MT Bold',Arial,sans-serif" font-weight="800" font-size="40" fill="${c}">${i+1}</text>`).join('');
for(let n=1;n<=10;n++) DS_EX['nums'+n]=dsNums(n);
const DS_HOPL=[[0,0,1,44,1],[1,0,2,22,1],[1,22,3,22,1],[2,0,4,44,1],[3,0,5,22,1],[3,22,6,22,1],[4,0,7,44,1],[5,0,8,22,1],[5,22,9,22,1]];   // classic hopscotch of Kursbuch p28/p29: 1 | 2 over 3 | 4 | 5 over 6 | 7 | 8 over 9 | round 10 (Ahmed 2026-12-10)
const dsHop=(n,ink,fill,cross)=>()=>{ let o=`<g transform="matrix(1,0,-.16,1,8,0)" stroke="${ink}" stroke-width="2.4" fill="${fill}" stroke-linejoin="round">`; const T=(x,y,k)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="15" stroke="none" fill="${ink}">${k}</text>`;
  DS_HOPL.forEach(([c,y,k,h])=>{ if(k>n) return; const x=c*34; o+=`<rect x="${x}" y="${y}" width="34" height="${h}" rx="3"/>`+T(x+17,y+h/2+5,k); });
  if(n>=10){ o+=`<ellipse cx="${6*34+20}" cy="22" rx="21" ry="24"/>`+T(6*34+20,28,10); }
  o+='</g>'; if(cross) o+=`<path d="M${6*34-2},0 L${6*34+36},44 M${6*34+36},0 L${6*34-2},44" stroke="#d9363e" stroke-width="3.6" stroke-linecap="round" transform="translate(6,0)"/>`; return o; };
DS_EX.hop9=dsHop(9,'#ffffff','none'); DS_EX.hopb10=dsHop(10,'#2f5fa8','none'); DS_EX.hopb10x=dsHop(10,'#2f5fa8','none',1); DS_EX.hopb9=dsHop(9,'#2f5fa8','none');
DS_EX.stone=()=>`<ellipse rx="7" ry="4.5" fill="#c9c3b6" stroke="#7d776a" stroke-width="1.6"/>`;
const dsCtable=(a,b)=>()=>`<g><rect x="186" y="34" width="28" height="30" fill="#8a5a2c"/><ellipse cx="200" cy="22" rx="98" ry="22" fill="#e2c14a" stroke="#a88a22" stroke-width="3"/>`+[a,b].map((n,i)=>n==null?'':`<g transform="translate(${i?206:158},16) rotate(${i?10:-8})"><rect width="34" height="24" rx="3" fill="#fff" stroke="#9aa" stroke-width="1.6"/><text x="17" y="19" text-anchor="middle" font-family="'Arial Rounded MT Bold',Arial,sans-serif" font-weight="800" font-size="18" fill="${n==='6'?'#0d8a96':'#1b8fc0'}">${n}</text></g>`).join('')+`</g>`;
DS_EX.ctable34=dsCtable('3','4'); DS_EX.ctable61=dsCtable('6','1'); DS_EX.ctable6=dsCtable('6',null); DS_EX.ctable0=dsCtable(null,null);
DS_EX.cardsfly=()=>`<g fill="#e8636e" stroke="#9c2f3a" stroke-width="1.6"><rect x="-6" y="0" width="22" height="30" rx="3" transform="rotate(-24)"/><rect x="40" y="-30" width="22" height="30" rx="3" transform="rotate(18 50 -15)"/><rect x="110" y="-8" width="22" height="30" rx="3" transform="rotate(-10 120 7)"/></g>`;
const DS_PROP={
 cards:()=>`<g stroke="#8a2a3a" stroke-width="1.6"><rect x="-14" y="-22" width="20" height="30" rx="3" fill="#d9566b" transform="rotate(-18)"/><rect x="-8" y="-24" width="20" height="30" rx="3" fill="#e0687b" transform="rotate(-4)"/><rect x="-2" y="-24" width="20" height="30" rx="3" fill="#e87c8d" transform="rotate(10)"/></g>`,
 shirtyellow:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#f2c82e" stroke="#b8921a" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtwhite:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#ffffff" stroke="#8a8f96" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtgrey:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#a7adb3" stroke="#6c7279" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtorange:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#f08a2c" stroke="#b5601a" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtred:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#d9363e" stroke="#9c1f26" stroke-width="2" stroke-linejoin="round"/></g>`,
 shirtgreen:()=>`<g><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="#3f9a45" stroke="#276b2c" stroke-width="2" stroke-linejoin="round"/></g>`,
 yogurt:()=>`<g><path d="M-13,-8 h26 l-3,24 h-20z" fill="#fff" stroke="#9aa" stroke-width="2"/><rect x="-14" y="-12" width="28" height="6" rx="2" fill="#3b7fc4"/><circle cx="0" cy="5" r="5" fill="#f2c94c"/></g>`,
 cheese:()=>`<g transform="rotate(-15)"><path d="M-18,8 L18,8 L18,-6 Z" fill="#f6c93a" stroke="#d9a21f" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="3" r="2.4" fill="#d9a21f"/><circle cx="-2" cy="6" r="1.8" fill="#d9a21f"/></g>`,
 salad:()=>`<g><circle r="19" fill="#5f9d34"/><path d="M-14,-4 Q-4,-16 8,-8 M-12,6 Q0,-4 14,4 M-4,14 Q4,6 12,14" stroke="#9fd16a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0,-18 L0,16" stroke="#8cc257" stroke-width="2"/></g>`,
 ice:()=>`<g><path d="M-5,8 h10 l2,13 h-14z" fill="#e0a82e"/><path d="M-16,-6 h32 q-2,16 -16,16 q-14,0 -16,-16z" fill="#f0c54a"/><circle cx="-6" cy="-12" r="11" fill="#e98ab0"/><circle cx="7" cy="-13" r="11" fill="#6b3b2a"/><ellipse cx="0" cy="22" rx="14" ry="3.5" fill="#e0a82e"/></g>`,
 choc:()=>`<g transform="rotate(-18)"><rect x="-17" y="-12" width="34" height="24" rx="3" fill="#6a3b25"/><path d="M-17,-2 h34" stroke="#4a2616" stroke-width="2"/><path d="M-17,6 h34 M-6,-12 v24 M5,-12 v24" stroke="#4a2616" stroke-width="1.6"/><path d="M-17,0 L-8,12 L-17,12Z" fill="#f08a2c"/></g>`,
 pizza:()=>`<g transform="rotate(-20)"><path d="M-18,-14 L22,-8 L-6,24Z" fill="#f5c344" stroke="#d98f3a" stroke-width="3" stroke-linejoin="round"/><circle cx="2" cy="-3" r="3.4" fill="#d9442e"/><circle cx="-6" cy="8" r="3" fill="#d9442e"/><circle cx="9" cy="6" r="2.6" fill="#4d8a2c"/></g>`,
 bowl:()=>`<g><path d="M-18,0 h36 q-3,18 -18,18 q-15,0 -18,-18z" fill="#e0a82e"/><path d="M-4,18 h8 v7 h-8z" fill="#c98f22"/><path d="M-18,25 h36" stroke="#c98f22" stroke-width="3"/><path d="M-14,0 q14,-22 28,0z" fill="#8dbf4f"/></g>`,
 bread:()=>`<g transform="rotate(-12)"><path d="M-22,6 Q-26,-12 -8,-14 H8 Q26,-12 22,6 Q0,14 -22,6Z" fill="#d89a4a" stroke="#a8692a" stroke-width="2.2" stroke-linejoin="round"/><path d="M-10,-12 l5,14 M2,-13 l5,14 M13,-10 l4,12" stroke="#f1c27a" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`,
 cake:()=>`<g><path d="M-20,12 Q-22,-6 -10,-12 Q0,-18 10,-12 Q22,-6 20,12Z" fill="#8a5232" stroke="#5e3319" stroke-width="2"/><ellipse cx="0" cy="-12" rx="7" ry="3" fill="#5e3319"/><g fill="#fff" opacity=".9"><circle cx="-10" cy="-6" r="2.2"/><circle cx="2" cy="-9" r="2"/><circle cx="12" cy="-4" r="2.2"/><circle cx="-4" cy="2" r="2"/></g></g>`,
 chocbit:()=>`<g><rect x="-8" y="-7" width="16" height="14" rx="2" fill="#5a3320"/></g>`
};
// Kursbuch Modul 5 (playground): equipment drawn big (origin = ground, centre; up = negative); the girl/dino stand ON it (their fy is set in the scene)
DS_EX.swing=()=>`<g><path d="M-74,0 L-40,-205 M74,0 L40,-205" stroke="#b84a78" stroke-width="9" stroke-linecap="round"/><path d="M-46,-205 H46" stroke="#b84a78" stroke-width="10" stroke-linecap="round"/><path d="M-32,-203 V-96 M32,-203 V-96" stroke="#7a6a60" stroke-width="2.4"/></g>`;
DS_EX.swingseat=()=>`<g><path d="M-33,-100 H33 V-90 H-33Z" fill="#35a0a8" stroke="#1f6e74" stroke-width="2"/><path d="M-32,-203 V-100 M32,-203 V-100" stroke="#7a6a60" stroke-width="2.4"/></g>`;
DS_EX.swingtwo=()=>`<g><path d="M-74,0 L-40,-205 M74,0 L40,-205" stroke="#b84a78" stroke-width="9" stroke-linecap="round"/><path d="M-46,-205 H46" stroke="#b84a78" stroke-width="10" stroke-linecap="round"/><path d="M-20,-203 V-70 M20,-203 V-70" stroke="#7a6a60" stroke-width="2.4"/><path d="M-30,-72 H30 V-63 H-30Z" fill="#35a0a8" stroke="#1f6e74" stroke-width="2"/></g>`;
DS_EX.seesaw=()=>`<g><path d="M-13,0 L0,-34 L13,0Z" fill="#b84a78"/><g transform="translate(0,-34) rotate(13)"><rect x="-108" y="-6" width="216" height="12" rx="4" fill="#d89a3a" stroke="#9c6a1e" stroke-width="2"/><rect x="-88" y="-18" width="8" height="13" rx="2" fill="#35a0a8"/><rect x="80" y="-18" width="8" height="13" rx="2" fill="#35a0a8"/></g></g>`;
DS_EX.slide=()=>`<g><path d="M-100,0 L-78,-136 M-86,0 L-68,-136" stroke="#3b8fc4" stroke-width="5" stroke-linecap="round"/><path d="M-95,-30 L-82,-28 M-92,-55 L-80,-53 M-90,-80 L-77,-78 M-87,-105 L-74,-103" stroke="#3b8fc4" stroke-width="4"/><rect x="-76" y="-140" width="52" height="8" fill="#b84a78"/><rect x="-72" y="-140" width="6" height="140" fill="#b84a78"/><rect x="-32" y="-140" width="6" height="140" fill="#b84a78"/><path d="M-24,-138 C30,-134 66,-62 118,-12" stroke="#c43a6c" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M-24,-138 C30,-134 66,-62 118,-12" stroke="#f2d65a" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
DS_EX.frame=()=>`<g><rect x="-70" y="-170" width="140" height="170" fill="#f6efe0" fill-opacity=".35" stroke="#a8691f" stroke-width="8"/><rect x="42" y="-166" width="24" height="162" fill="#3b9a8a"/><g stroke="#c4457a" stroke-width="4.5"><path d="M-66,-45 H42 M-66,-90 H42 M-66,-135 H42"/></g><path d="M-30,-166 V-30" stroke="#b86a8a" stroke-width="3"/></g>`;
DS_EX.table=()=>`<g><rect x="-80" y="-78" width="160" height="10" rx="3" fill="#7a9a3a" stroke="#56701f" stroke-width="2"/><rect x="-72" y="-68" width="8" height="68" fill="#56701f"/><rect x="64" y="-68" width="8" height="68" fill="#56701f"/><path d="M-36,-80 H38 L46,-86 H-28Z" fill="#fff" stroke="#bbb"/><path d="M-12,-83 q8,-6 16,0 t16,-1" stroke="#e86a8a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;

// Kursbuch Modul 6 (family): flat family members in the book's look (origin = ground, centre; up = negative), the family photo held by Jana, the dino poster
const dsPer=(o)=>{ const sk=o.skin||'#f6cfa6', hr=o.hair, top=o.top, bt=o.bottom, sh=o.shoe||'#3a2e2e', y0=-90;
  let g=`<g>`;
  if(o.cane) g+=`<path d="M52,-110 V-4" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M52,-110 q-9,-8 -16,2" fill="none" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/>`;
  if(o.skirt) g+=`<rect x="-14" y="-92" width="11" height="84" rx="4" fill="${sk}"/><rect x="3" y="-92" width="11" height="84" rx="4" fill="${sk}"/><path d="M-26,-96 H26 L32,-46 H-32Z" fill="${bt}"/>`;
  else g+=`<rect x="-21" y="-94" width="19" height="88" rx="5" fill="${bt}"/><rect x="2" y="-94" width="19" height="88" rx="5" fill="${bt}"/>`;
  g+=`<ellipse cx="-12" cy="-4" rx="14" ry="6" fill="${sh}"/><ellipse cx="13" cy="-4" rx="14" ry="6" fill="${sh}"/>`;
  g+=`<path d="M-27,-148 Q0,-160 27,-148 L24,-86 H-24Z" fill="${top}"/>`;
  if(o.plaid) g+=`<g stroke="#fff" stroke-opacity=".35" stroke-width="2"><path d="M-14,-152 V-88 M0,-154 V-88 M14,-152 V-88 M-26,-134 H26 M-26,-114 H26 M-25,-96 H25"/></g>`;
  if(o.vest) g+=`<path d="M-27,-148 L-6,-152 L0,-100 L-24,-86Z M27,-148 L6,-152 L0,-100 L24,-86Z" fill="${o.vest}"/>`;
  g+=o.hips?`<path d="M-26,-142 Q-48,-120 -30,-92 M26,-142 Q48,-120 30,-92" stroke="${top}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="-30" cy="-90" r="6.5" fill="${sk}"/><circle cx="30" cy="-90" r="6.5" fill="${sk}"/>`
     :o.crossed?`<path d="M-26,-142 Q-36,-120 -14,-112 M26,-142 Q36,-120 14,-112" stroke="${top}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-112" r="6.5" fill="${sk}"/><circle cx="12" cy="-112" r="6.5" fill="${sk}"/>`
     :`<path d="M-26,-142 Q-34,-118 -30,-96 M26,-142 Q34,-118 30,-96" stroke="${top}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="-30" cy="-92" r="6.5" fill="${sk}"/><circle cx="30" cy="-92" r="6.5" fill="${sk}"/>`;
  g+=`<rect x="-7" y="-160" width="14" height="14" rx="5" fill="${sk}"/>`;
  if(o.pig) g+=`<path d="M-24,-178 Q-40,-170 -38,-148" stroke="${hr}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M24,-178 Q40,-170 38,-148" stroke="${hr}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  if(o.bun) g+=`<circle cx="0" cy="-206" r="14" fill="${hr}"/><circle cx="-20" cy="-188" r="11" fill="${hr}"/><circle cx="20" cy="-188" r="11" fill="${hr}"/>`;
  g+=`<circle cx="0" cy="-178" r="22" fill="${sk}"/>`;
  g+=o.cap?`<path d="M-24,-182 Q-22,-204 2,-204 Q24,-204 25,-182 Z" fill="${o.cap}"/><path d="M12,-184 H34 Q30,-178 12,-178Z" fill="${o.cap}"/><path d="M-24,-182 Q-30,-176 -24,-170" stroke="${hr}" stroke-width="6" fill="none"/>`
    :o.spiky?`<path d="M-23,-178 Q-26,-203 -8,-200 L-4,-212 L4,-201 L14,-210 L18,-198 Q28,-196 23,-178 Q16,-188 0,-190 Q-14,-188 -23,-178Z" fill="${hr}"/>`
    :`<path d="M-24,-176 Q-28,-203 0,-202 Q28,-203 24,-176 Q18,-192 0,-192 Q-16,-192 -24,-176Z" fill="${hr}"/>`;
  if(o.bob) g+=`<path d="M-24,-180 Q-26,-158 -20,-156 L-18,-176Z M24,-180 Q26,-158 20,-156 L18,-176Z" fill="${hr}"/>`;
  g+=`<circle cx="-8" cy="-178" r="2.6" fill="#2a1d1d"/><circle cx="8" cy="-178" r="2.6" fill="#2a1d1d"/><path d="M-7,-168 Q0,-162 7,-168" stroke="#a5382f" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="-14" cy="-170" r="3.4" fill="#f19a96" opacity=".5"/><circle cx="14" cy="-170" r="3.4" fill="#f19a96" opacity=".5"/>`;
  if(o.glasses) g+=`<g fill="none" stroke="#3a2e2e" stroke-width="2"><circle cx="-8" cy="-178" r="6.5"/><circle cx="8" cy="-178" r="6.5"/><path d="M-1.5,-178 H1.5"/></g>`;
  return g+`</g>`; };
const DS_PER={
 mutter:()=>dsPer({hair:'#f0d067',top:'#b867ad',bottom:'#2d6ea0',bob:1,hips:1}),
 vater:()=>dsPer({hair:'#6a3b25',top:'#d9566a',plaid:1,bottom:'#2b86b4',glasses:1,shoe:'#26262c'}),
 opa:()=>dsPer({hair:'#cfcfd2',top:'#e8e1d2',vest:'#4a4c58',bottom:'#8d929c',cap:'#7b7668',cane:1,shoe:'#3a2e2e'}),
 oma:()=>dsPer({hair:'#d9d5cd',top:'#f2c94c',bottom:'#6c6f7e',skirt:1,bun:1,glasses:1,shoe:'#4a3a3a'}),
 bruder:()=>dsPer({hair:'#4a2f22',top:'#f08a2c',bottom:'#2f5f8f',spiky:1,crossed:1,shoe:'#c9667a'}),
 schwester:()=>dsPer({hair:'#f0d067',top:'#ffffff',bottom:'#e69ab8',skirt:1,pig:1,shoe:'#c9667a'})
};
Object.keys(DS_PER).forEach(k=>{ DS_EX['p_'+k]=DS_PER[k]; });
const dsPhoto=(n)=>()=>{ const hl=n?[[-52,-52,30,98],[0,-52,24,98],[52,-52,30,98]][n-1]:null;
  return `<g><rect x="-86" y="-134" width="172" height="134" rx="4" fill="#9fd0ee" stroke="#a8691f" stroke-width="9"/><rect x="-82" y="-50" width="164" height="46" fill="#9bd16a"/>`
   +`<g transform="translate(-50,-2) scale(.46)">${DS_PER.opa()}</g><g transform="translate(0,-2) scale(.34)"><g>${dsGirl()}</g></g><g transform="translate(50,-2) scale(.46)">${DS_PER.oma()}</g>`
   +(hl?`<ellipse cx="${hl[0]}" cy="${hl[1]}" rx="${hl[2]}" ry="${hl[3]/2+8}" fill="none" stroke="#e8453c" stroke-width="3.5" stroke-dasharray="7 5"/>`:'')+`</g>`; };
DS_EX.photo=dsPhoto(0); DS_EX.photo1=dsPhoto(1); DS_EX.photo2=dsPhoto(2); DS_EX.photo3=dsPhoto(3);
DS_EX.dposter=()=>{ const dn=(x,y,c,s)=>`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-10" rx="11" ry="14" fill="${c}"/><circle cx="7" cy="-28" r="8" fill="${c}"/><path d="M-10,-6 L-24,-2 L-10,-14Z" fill="${c}"/><circle cx="10" cy="-30" r="1.6" fill="#222"/></g>`;
  return `<g transform="rotate(-7)"><rect x="-70" y="-168" width="140" height="170" fill="#fff" stroke="#c9c2b4" stroke-width="3"/>`
   +dn(-40,-112,'#8a5cb0',1.5)+dn(-4,-118,'#e86b8a',1.6)+dn(36,-110,'#3a9ad0',1.7)+dn(-50,-60,'#3f9a45',1.3)
   +[[-46,-22],[-22,-30],[2,-24],[24,-30],[48,-22],[-30,-70],[10,-74],[40,-64]].map(([x,y])=>dn(x,y,'#f08a2c',.95)).join('')+`</g>`; };
// Kursbuch Modul 7 (zoo animals): drawn in the book's cartoon look (origin = ground/perch, centre; up = negative); phones for the photo dialog (p46)
const DS_AN='stroke="#3d2e24" stroke-width="2" stroke-linejoin="round"';
DS_EX.a_parrot=()=>`<g ${DS_AN}><path d="M-78,-4 Q0,8 78,-6" stroke="#7a4a22" stroke-width="7" fill="none" stroke-linecap="round"/><g class="dsx-bob"><path d="M2,-22 Q6,22 20,44 Q-6,40 -10,-18Z" fill="#2a9bd6"/><path d="M-4,-20 Q-2,20 8,40" stroke="#3f9a45" stroke-width="3" fill="none"/><path d="M-5,-10 L-6,0 M5,-10 L6,0" stroke="#d98a2c" stroke-width="3"/><ellipse cx="2" cy="-40" rx="17" ry="28" fill="#d9363e"/><ellipse cx="7" cy="-36" rx="9" ry="21" fill="#2f7fc4"/><path d="M3,-46 Q6,-36 4,-26" stroke="#f2c94c" stroke-width="4" fill="none"/><path d="M10,-46 Q13,-36 11,-26" stroke="#3f9a45" stroke-width="3" fill="none"/><circle cx="-4" cy="-76" r="14" fill="#d9363e"/><ellipse cx="-9" cy="-73" rx="7" ry="6" fill="#f4eedd"/><circle cx="-10" cy="-77" r="3" fill="#fff"/><circle cx="-10.5" cy="-77" r="1.7" fill="#222" stroke="none"/><path d="M-15,-84 Q-34,-82 -29,-64 Q-24,-72 -17,-69Z" fill="#f2c94c"/></g></g>`;
DS_EX.a_notes=()=>`<g font-family="Arial,sans-serif" font-weight="800" fill="#3d2e24"><text class="dsx-note" x="0" y="0" font-size="30">♪</text><text class="dsx-note" style="animation-delay:.5s" x="26" y="-14" font-size="34">♫</text><text class="dsx-note" style="animation-delay:1s" x="54" y="4" font-size="28">♪</text></g>`;
DS_EX.a_seal=()=>`<g ${DS_AN}><ellipse cx="0" cy="2" rx="52" ry="13" fill="#8d86a6"/><path d="M36,-14 Q54,-18 60,-34 Q58,-20 62,-6 Q46,-6 34,-8Z" fill="#6f757d"/><path d="M-34,-8 Q-38,-44 -26,-62 Q-12,-80 4,-62 Q26,-34 40,-14 Q30,-2 -34,-8Z" fill="#858b94"/><ellipse cx="-22" cy="-34" rx="10" ry="22" fill="#c9ccd1" stroke="none"/><circle cx="-22" cy="-70" r="15" fill="#858b94"/><ellipse cx="-34" cy="-66" rx="9" ry="7" fill="#c9ccd1"/><ellipse cx="-42" cy="-68" rx="3.6" ry="2.8" fill="#222" stroke="none"/><circle cx="-27" cy="-75" r="2.8" fill="#222" stroke="none"/><path d="M-40,-62 Q-34,-58 -28,-62" fill="none" stroke-width="1.6"/><path d="M-44,-66 l-14,-3 M-44,-64 l-14,2" stroke-width="1.2"/><g class="dsx-clap"><ellipse cx="-12" cy="-36" rx="6" ry="14" transform="rotate(-25 -12 -36)" fill="#6f757d"/></g><ellipse cx="-30" cy="-36" rx="6" ry="14" transform="rotate(25 -30 -36)" fill="#6f757d"/></g>`;
DS_EX.a_kanga=()=>`<g ${DS_AN}><g class="dsx-hop"><path d="M26,-24 Q60,-18 78,6 Q50,6 20,-8Z" fill="#d8873a"/><ellipse cx="10" cy="-14" rx="13" ry="18" fill="#d8873a"/><ellipse cx="-6" cy="-2" rx="15" ry="4.5" fill="#c9772c"/><ellipse cx="6" cy="-46" rx="16" ry="30" transform="rotate(-12 6 -46)" fill="#e39a45"/><ellipse cx="-3" cy="-42" rx="8" ry="18" fill="#f4d3a0" stroke="none"/><ellipse cx="-12" cy="-54" rx="4" ry="9" transform="rotate(30 -12 -54)" fill="#d8873a"/><ellipse cx="-14" cy="-86" rx="11" ry="12" fill="#e39a45"/><ellipse cx="-25" cy="-81" rx="8" ry="6" fill="#f4d3a0"/><circle cx="-31" cy="-83" r="2.2" fill="#222" stroke="none"/><circle cx="-16" cy="-90" r="2.4" fill="#222" stroke="none"/><ellipse cx="-6" cy="-104" rx="4" ry="11" transform="rotate(-12 -6 -104)" fill="#e39a45"/><ellipse cx="-17" cy="-103" rx="4" ry="11" transform="rotate(-20 -17 -103)" fill="#e39a45"/></g></g>`;
DS_EX.a_flamingo=()=>`<g ${DS_AN}><path d="M-2,-60 L-2,0 M6,-60 L14,-40 L4,-34" stroke="#e8789a" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M24,-76 Q42,-76 46,-62 Q30,-62 18,-66Z" fill="#d9739a"/><ellipse cx="4" cy="-74" rx="24" ry="15" transform="rotate(-8 4 -74)" fill="#f28fb0"/><path d="M-8,-70 Q6,-60 22,-72" fill="none" stroke="#d9739a"/><path d="M-14,-78 Q-36,-92 -24,-112 Q-14,-128 -24,-140" stroke="#3d2e24" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-14,-78 Q-36,-92 -24,-112 Q-14,-128 -24,-140" stroke="#f28fb0" stroke-width="6.4" fill="none" stroke-linecap="round"/><circle cx="-24" cy="-143" r="7.4" fill="#f28fb0"/><path d="M-30,-146 q-9,1 -10,9 q8,0 13,-4z" fill="#f4e6d8"/><path d="M-37,-142 q-3,3 -3,6 q3,0 5,-2z" fill="#3d2e24"/><circle cx="-26" cy="-146" r="1.8" fill="#222" stroke="none"/></g>`;
DS_EX.a_bear=()=>`<g ${DS_AN}><ellipse cx="-20" cy="-7" rx="15" ry="8" fill="#7a4c26"/><ellipse cx="20" cy="-7" rx="15" ry="8" fill="#7a4c26"/><ellipse cx="0" cy="-34" rx="30" ry="34" fill="#8a5a30"/><ellipse cx="0" cy="-32" rx="16" ry="22" fill="#b57e4a" stroke="none"/><ellipse cx="-33" cy="-40" rx="9" ry="18" transform="rotate(14 -33 -40)" fill="#8a5a30"/><ellipse cx="33" cy="-40" rx="9" ry="18" transform="rotate(-14 33 -40)" fill="#8a5a30"/><circle cx="-19" cy="-102" r="8" fill="#8a5a30"/><circle cx="19" cy="-102" r="8" fill="#8a5a30"/><circle cx="-19" cy="-102" r="4" fill="#d9a07a" stroke="none"/><circle cx="19" cy="-102" r="4" fill="#d9a07a" stroke="none"/><circle cx="0" cy="-82" r="24" fill="#8a5a30"/><ellipse cx="0" cy="-74" rx="12" ry="9" fill="#d9b07a"/><ellipse cx="0" cy="-79" rx="4.6" ry="3.2" fill="#222" stroke="none"/><circle cx="-9" cy="-87" r="2.6" fill="#222" stroke="none"/><circle cx="9" cy="-87" r="2.6" fill="#222" stroke="none"/><path d="M-5,-70 Q0,-66 5,-70" fill="none" stroke-width="1.8"/></g>`;
DS_EX.a_zebra=()=>`<g ${DS_AN}><clipPath id="dszc"><ellipse cx="0" cy="-62" rx="34" ry="22"/></clipPath><path d="M-34,-70 Q-48,-62 -42,-40" stroke="#333" stroke-width="4" fill="none"/><g fill="#fff"><rect x="-27" y="-48" width="8" height="46" rx="2"/><rect x="-13" y="-48" width="8" height="46" rx="2"/><rect x="9" y="-48" width="8" height="46" rx="2"/><rect x="22" y="-48" width="8" height="46" rx="2"/></g><g fill="#333" stroke="none"><rect x="-27" y="-6" width="8" height="5"/><rect x="-13" y="-6" width="8" height="5"/><rect x="9" y="-6" width="8" height="5"/><rect x="22" y="-6" width="8" height="5"/></g><path d="M-27,-30 h8 M-27,-18 h8 M-13,-30 h8 M-13,-18 h8 M9,-30 h8 M9,-18 h8 M22,-30 h8 M22,-18 h8" stroke="#333" stroke-width="3.4"/><path d="M10,-66 Q22,-94 33,-108 L55,-99 Q46,-84 42,-58Z" fill="#fff"/><ellipse cx="0" cy="-62" rx="34" ry="22" fill="#fff"/><g clip-path="url(#dszc)" stroke="#333" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M-26,-90 Q-22,-62 -28,-38 M-14,-90 Q-10,-62 -16,-38 M-2,-90 Q2,-62 -4,-38 M10,-90 Q14,-62 8,-38 M22,-90 Q26,-62 20,-38"/></g><path d="M26,-92 q9,7 19,3 M21,-80 q10,7 21,3 M17,-68 q11,6 22,3" stroke="#333" stroke-width="3.6" fill="none"/><path d="M33,-108 Q22,-90 10,-66" stroke="#333" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="-100" rx="15" ry="9" transform="rotate(24 54 -100)" fill="#fff"/><ellipse cx="65" cy="-94" rx="6.4" ry="5.4" fill="#4a4048"/><circle cx="52" cy="-103" r="2.2" fill="#222" stroke="none"/><ellipse cx="42" cy="-112" rx="4" ry="8" transform="rotate(-20 42 -112)" fill="#fff"/><ellipse cx="42" cy="-111" rx="1.8" ry="4.5" transform="rotate(-20 42 -111)" fill="#333" stroke="none"/></g>`;
const dsPhone=(inner,bg)=>()=>`<g><clipPath id="dsphc"><rect x="-54" y="-146" width="108" height="128"/></clipPath><rect x="-62" y="-162" width="124" height="162" rx="12" fill="#eef1f4" stroke="#8a929c" stroke-width="3"/><rect x="-54" y="-146" width="108" height="128" fill="${bg}"/><g clip-path="url(#dsphc)"><rect x="-54" y="-50" width="108" height="32" fill="#8fcf60"/>${inner}</g><circle cx="0" cy="-154" r="2.5" fill="#8a929c"/><rect x="-12" y="-11" width="24" height="4" rx="2" fill="#b9c0c8"/></g>`;
DS_EX.ph_flamingo=dsPhone(`<g transform="translate(6,-20) scale(.74)">${DS_EX.a_flamingo()}</g>`,'#bfe6f5');
DS_EX.ph_bear=dsPhone(`<g transform="translate(0,-18) scale(.98)">${DS_EX.a_bear()}</g>`,'#bfe6f5');
DS_EX.ph_zebra=dsPhone(`<g transform="translate(-6,-20) scale(1.1)">${DS_EX.a_zebra()}</g>`,'#bfe6f5');
DS_EX.ph_dino=dsPhone(`<ellipse cx="0" cy="-70" rx="60" ry="84" fill="#f5a03a"/><ellipse cx="6" cy="-60" rx="32" ry="62" fill="#fbc65a"/><g fill="#e8892a"><circle cx="-34" cy="-98" r="4.5"/><circle cx="-24" cy="-62" r="4.5"/><circle cx="-38" cy="-36" r="4.5"/><circle cx="-14" cy="-120" r="4"/></g>`,'#bfe6f5');
// Kursbuch Modul 8 (Mein Kopf tut weh): mirror with the dinosaur's reflection, plaster, pain marks
DS_EX.mirror=()=>`<g><rect x="-52" y="-176" width="104" height="176" rx="8" fill="#e0587a" stroke="#a83655" stroke-width="3"/><clipPath id="dsmc"><rect x="-44" y="-168" width="88" height="160" rx="4"/></clipPath><rect x="-44" y="-168" width="88" height="160" rx="4" fill="#cfeaf4"/><g clip-path="url(#dsmc)"><g class="dsch dsc-dino pose-down m-wow" transform="translate(0,-10) scale(-.6,.6)">${dsDino()}</g><path d="M-34,-164 L-12,-164 L-44,-118Z M-6,-164 L6,-164 L-44,-96Z" fill="#fff" opacity=".5"/></g></g>`;
DS_EX.plaster=()=>`<g transform="rotate(-18)"><rect x="-17" y="-7" width="34" height="14" rx="6" fill="#f2cfa4" stroke="#c99a6a" stroke-width="2"/><rect x="-6" y="-7" width="12" height="14" fill="#f8e3c4" stroke="#c99a6a" stroke-width="1.4"/></g>`;
DS_EX.hurt=()=>`<g stroke="#e8453c" stroke-width="3.4" stroke-linecap="round" fill="none"><path class="dsx-note" d="M-26,-18 l-12,-8 M-22,-4 l-15,0 M-26,10 l-12,8"/><path class="dsx-note" style="animation-delay:.6s" d="M26,-18 l12,-8 M22,-4 l15,0 M26,10 l12,8"/></g>`;
DS_PROP.shellp=()=>`<g transform="rotate(-20)"><path d="M-14,4 l8,-12 l8,9 l7,-11 l7,12 l-4,6 l-22,0z" fill="#f3efe6" stroke="#b9ad98" stroke-width="2" stroke-linejoin="round"/></g>`;   // Kursbuch p8: Jana holds a piece of the egg shell
DS_EX.bin=()=>`<g><path d="M-22,-46 L22,-46 L17,0 L-17,0Z" fill="#f08fb0" stroke="#c0587f" stroke-width="2.5" stroke-linejoin="round"/><path d="M-20,-34 H20 M-18,-22 H18 M-16,-10 H16 M-10,-46 L-7,0 M0,-46 V0 M10,-46 L7,0" stroke="#fbc3d6" stroke-width="2"/><ellipse cx="0" cy="-46" rx="22" ry="5" fill="#c0587f"/></g>`;   // pink waste basket of the p8 panels
DS_PROP.plaster=()=>`<g transform="rotate(-18) scale(1.15)"><rect x="-17" y="-7" width="34" height="14" rx="6" fill="#f2cfa4" stroke="#c99a6a" stroke-width="2"/><rect x="-6" y="-7" width="12" height="14" fill="#f8e3c4" stroke="#c99a6a" stroke-width="1.4"/></g>`;
const DS_BG={

 yard:()=>`<rect width="400" height="240" fill="#bfe6f5"/><rect x="30" y="20" width="130" height="80" fill="#3f8fc4"/><path d="M20,24 L95,-4 L170,24Z" fill="#c0503a"/><rect x="62" y="40" width="26" height="30" fill="#f4f8fb"/><ellipse cx="320" cy="36" rx="44" ry="34" fill="#4d9a3a"/><rect x="316" y="56" width="9" height="44" fill="#7a4a22"/>
  <rect y="86" width="400" height="36" fill="#f2d65a"/><g fill="#e0bc3e"><rect x="12" y="86" width="5" height="36"/><rect x="62" y="86" width="5" height="36"/><rect x="112" y="86" width="5" height="36"/><rect x="162" y="86" width="5" height="36"/><rect x="212" y="86" width="5" height="36"/><rect x="262" y="86" width="5" height="36"/><rect x="312" y="86" width="5" height="36"/><rect x="362" y="86" width="5" height="36"/></g><rect y="122" width="400" height="118" fill="#cfc7b7"/>`,
 playroom:()=>`<rect width="400" height="240" fill="#f6e3b8"/><rect x="40" y="18" width="150" height="92" fill="#f09a3a"/><rect x="48" y="26" width="64" height="38" fill="#4a9ad0"/><rect x="120" y="26" width="62" height="38" fill="#f6d65a"/><rect x="48" y="70" width="134" height="32" fill="#e8823a"/><circle cx="80" cy="86" r="3" fill="#fff"/><circle cx="150" cy="86" r="3" fill="#fff"/><rect x="340" y="22" width="40" height="50" fill="#a9d8f0" stroke="#e8e0cf" stroke-width="4"/>
  <rect y="132" width="400" height="108" fill="#d9c0a2"/><rect y="128" width="400" height="6" fill="#c0a483"/>`,
 bedroom:()=>`<rect width="400" height="240" fill="#bfe3ee"/><rect y="150" width="400" height="90" fill="#e6a85a"/><rect y="146" width="400" height="6" fill="#c98842"/>
  <rect x="150" y="16" width="70" height="80" fill="#a9d8f0" stroke="#e8e0cf" stroke-width="5"/><path d="M185,16 v80" stroke="#e8e0cf" stroke-width="3"/><path d="M128,10 h26 v92 h-26z M216,10 h26 v92 h-26z" fill="#7fbf4a"/><g fill="#a8dd75"><circle cx="141" cy="30" r="5"/><circle cx="141" cy="62" r="5"/><circle cx="229" cy="40" r="5"/><circle cx="229" cy="76" r="5"/></g>
  <rect x="2" y="104" width="130" height="86" rx="6" fill="#2f6fc0"/><rect x="2" y="88" width="130" height="38" rx="8" fill="#b02838"/><ellipse cx="30" cy="84" rx="26" ry="10" fill="#f2c94c"/>
  <rect x="318" y="8" width="82" height="150" fill="#c58a45"/><g fill="#e8b868"><rect x="324" y="58" width="70" height="5"/><rect x="324" y="108" width="70" height="5"/></g><rect x="330" y="30" width="10" height="28" fill="#c0392b"/><rect x="343" y="34" width="9" height="24" fill="#3b7fc4"/><rect x="354" y="26" width="10" height="32" fill="#7fbf4a"/><circle cx="378" cy="44" r="10" fill="#f2c94c"/>`,
 meadow:()=>`<rect width="400" height="240" fill="#bfe6f5"/><circle cx="330" cy="40" r="22" fill="#fff3a6"/><ellipse cx="90" cy="46" rx="40" ry="12" fill="#fff"/><ellipse cx="120" cy="40" rx="26" ry="11" fill="#fff"/>
  <ellipse cx="80" cy="130" rx="190" ry="40" fill="#9bd16a"/><rect y="120" width="400" height="120" fill="#86c850"/><g fill="#f2c94c"><circle cx="40" cy="150" r="4"/><circle cx="360" cy="140" r="4"/><circle cx="210" cy="132" r="3.5"/></g><g fill="#fff"><circle cx="100" cy="140" r="3.5"/><circle cx="310" cy="156" r="3.5"/></g>`,
 plain:()=>`<rect width="400" height="240" fill="#f6e3b8"/><rect y="150" width="400" height="90" fill="#dfae62"/><rect y="146" width="400" height="6" fill="#c98842"/><rect x="170" y="22" width="60" height="62" fill="#a9d8f0" stroke="#e8e0cf" stroke-width="5"/><path d="M200,22 v62" stroke="#e8e0cf" stroke-width="3"/>`,
 fridge:()=>`<rect width="400" height="240" fill="#f4d778"/><rect x="0" y="214" width="400" height="26" fill="#e9bf56"/>
  <rect x="36" y="0" width="330" height="240" fill="#4f93c4"/><rect x="46" y="6" width="150" height="228" fill="#9ecbe6"/><rect x="206" y="6" width="152" height="228" fill="#9ecbe6"/>
  <g fill="#e6f3fa"><rect x="46" y="62" width="150" height="7"/><rect x="46" y="120" width="150" height="7"/><rect x="46" y="176" width="150" height="7"/><rect x="206" y="88" width="152" height="7"/><rect x="206" y="160" width="152" height="7"/></g>
  <rect x="62" y="30" width="22" height="32" fill="#f4f8fb"/><rect x="90" y="44" width="14" height="18" fill="#bfe0f2"/><rect x="62" y="148" width="14" height="28" fill="#cfe9f7" rx="3"/><rect x="86" y="150" width="22" height="26" rx="4" fill="#d9772b"/><rect x="86" y="146" width="22" height="7" fill="#7d3d12"/>
  <ellipse cx="270" cy="68" rx="30" ry="13" fill="#f2c94c"/><rect x="242" y="58" width="56" height="13" rx="4" fill="#4a86b5" opacity=".6"/><rect x="318" y="62" width="30" height="24" fill="#e0a45a" opacity=".85"/>
  <ellipse cx="300" cy="142" rx="38" ry="12" fill="#f4f4ee"/><ellipse cx="300" cy="140" rx="31" ry="9" fill="#f0bd4f"/><circle cx="288" cy="139" r="3" fill="#d9442e"/><circle cx="305" cy="141" r="3" fill="#d9442e"/>`,
 room:()=>`<rect width="400" height="240" fill="#f6d97e"/><rect y="118" width="400" height="122" fill="#eab94f"/><rect y="116" width="400" height="5" fill="#d99a3a"/>
  <rect x="22" y="18" width="68" height="74" fill="#9fd0ee" stroke="#e8e0cf" stroke-width="5"/><path d="M56,18 v74 M22,55 h68" stroke="#e8e0cf" stroke-width="3"/><path d="M14,12 h22 v84 h-22z M76,12 h22 v84 h-22z" fill="#e8b23c" opacity=".9"/>
  <rect x="180" y="22" width="42" height="36" fill="#f6efe0" stroke="#8a5a2c" stroke-width="3"/><circle cx="201" cy="40" r="9" fill="#f5b53a"/>
  <rect x="352" y="0" width="48" height="150" fill="#a9cde8"/><rect x="362" y="28" width="22" height="26" fill="#f6efe0"/><circle cx="373" cy="41" r="5" fill="#b85fa8"/>
  <g fill="#a33f3f"><rect x="10" y="108" width="48" height="60" rx="5"/><rect x="342" y="108" width="48" height="60" rx="5"/></g>`
};
// Kursbuch Modul 2 p17: the open wardrobe (Jana shows the yellow T-shirt, Dino sits on a stool in a white one), big shirts for the Magst-du dialogs, cream hexagon panel
DS_BG.wardrobe=()=>`<rect width="400" height="240" fill="#bfe3ee"/><rect y="170" width="400" height="70" fill="#e6a85a"/><rect x="70" y="6" width="270" height="226" fill="#f2b840"/><rect x="104" y="20" width="204" height="212" fill="#6db9d6"/>
  <rect x="104" y="20" width="204" height="14" fill="#f6d98a"/><rect x="104" y="82" width="204" height="6" fill="#f6d98a"/><rect x="104" y="154" width="204" height="6" fill="#f6d98a"/>
  <rect x="112" y="40" width="52" height="30" rx="14" fill="#f08a9a"/><rect x="170" y="40" width="52" height="30" rx="14" fill="#f4a98a"/><rect x="228" y="40" width="52" height="30" rx="14" fill="#5aa7e0"/>
  <g stroke="#fff" stroke-width="1" fill-opacity=".95"><rect x="114" y="132" width="50" height="9" rx="2" fill="#f2c94c"/><rect x="114" y="123" width="50" height="9" rx="2" fill="#f08a2c"/><rect x="114" y="114" width="50" height="9" rx="2" fill="#3f9fd6"/><rect x="114" y="105" width="50" height="9" rx="2" fill="#6bbf5a"/><rect x="114" y="96" width="50" height="9" rx="2" fill="#6bbf5a"/>
  <rect x="186" y="132" width="50" height="9" rx="2" fill="#a77fc8"/><rect x="186" y="123" width="50" height="9" rx="2" fill="#e8869a"/><rect x="186" y="114" width="50" height="9" rx="2" fill="#e05a5a"/><rect x="186" y="105" width="50" height="9" rx="2" fill="#c9ccd2"/><rect x="186" y="96" width="50" height="9" rx="2" fill="#fff"/></g>
  <rect x="104" y="160" width="204" height="72" fill="#3f8fc4"/><path d="M206,160 v72" stroke="#2a6a98" stroke-width="2"/><rect x="190" y="190" width="14" height="5" rx="2" fill="#f6efe0"/><rect x="208" y="190" width="14" height="5" rx="2" fill="#f6efe0"/>
  <rect x="2" y="6" width="68" height="226" fill="#f2b840"/><rect x="340" y="6" width="58" height="226" fill="#f2b840"/>`;
const dsBigShirt=(f,st)=>()=>`<g transform="scale(2.6)"><path d="M-18,-14 L-8,-18 Q0,-12 8,-18 L18,-14 L26,-2 L16,2 L12,-4 V18 H-12 V-4 L-16,2 L-26,-2Z" fill="${f}" stroke="${st}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
Object.assign(DS_EX,{
 shg:dsBigShirt('#3f9a45','#276b2c'), shgrey:dsBigShirt('#b9bec4','#7a8087'),
 dwhite:()=>`<g transform="scale(2.5)"><path d="M-17,-14 L-7,-17 Q0,-11 7,-17 L17,-14 L22,-5 L14,-1 L11,-5 V16 H-11 V-5 L-14,-1 L-22,-5Z" fill="#fff" stroke="#9aa0a8" stroke-width="1.5" stroke-linejoin="round"/></g>`,
 stool:()=>`<g><rect x="-6" y="-44" width="12" height="44" fill="#4a8a4a"/><ellipse cx="0" cy="-46" rx="36" ry="9" fill="#5fa65f" stroke="#3d7a3d" stroke-width="2"/><ellipse cx="0" cy="-1" rx="26" ry="6" fill="#3d7a3d"/></g>`,
 hexa:()=>`<path d="M-120,-30 L-62,-122 L62,-122 L124,-30 L66,92 L-62,92Z" fill="#fbdca0"/>`,
});
DS_BG.zoo=()=>`<rect width="400" height="240" fill="#bfe6f5"/><ellipse cx="60" cy="104" rx="170" ry="34" fill="#a6d878"/><rect y="104" width="400" height="136" fill="#8fcf60"/><path d="M110,240 Q190,160 250,104 L290,104 Q250,170 240,240Z" fill="#e9d79a"/><ellipse cx="330" cy="30" rx="40" ry="12" fill="#fff"/><g stroke="#7f8a96" stroke-width="2.2" fill="none"><path d="M0,34 H236 M0,70 H236 M0,106 H236"/><path d="M0,34 V106 M24,34 V106 M48,34 V106 M72,34 V106 M96,34 V106 M120,34 V106 M144,34 V106 M168,34 V106 M192,34 V106 M216,34 V106 M236,34 V106"/></g><rect x="300" y="56" width="10" height="52" fill="#7a4a22"/><ellipse cx="305" cy="46" rx="44" ry="36" fill="#4d9a3a"/>`;
DS_BG.pond=()=>`<rect width="400" height="240" fill="#bfe6f5"/><ellipse cx="80" cy="104" rx="190" ry="34" fill="#a6d878"/><rect y="104" width="400" height="136" fill="#8fcf60"/><ellipse cx="290" cy="168" rx="140" ry="62" fill="#4aa8e0"/><ellipse cx="290" cy="164" rx="112" ry="46" fill="#6fc0ec"/><path d="M200,150 q14,-6 28,0 M330,184 q14,-6 28,0" stroke="#fff" stroke-width="3" fill="none"/><g stroke="#7f8a96" stroke-width="2.2" fill="none"><path d="M0,60 H170 M0,92 H170"/><path d="M0,60 V92 M24,60 V92 M48,60 V92 M72,60 V92 M96,60 V92 M120,60 V92 M144,60 V92 M170,60 V92"/></g><rect x="60" y="30" width="10" height="76" fill="#7a4a22"/><ellipse cx="65" cy="26" rx="46" ry="34" fill="#4d9a3a"/>`;
DS_BG.cream=()=>`<rect width="400" height="240" fill="#fbefc8"/><rect y="170" width="400" height="70" fill="#f1d38a"/><rect y="166" width="400" height="6" fill="#e2b95e"/>`;
const DS_FG={ cream:()=>'', wardrobe:()=>'', zoo:()=>'', pond:()=>'', yard:()=>'', playroom:()=>'', bedroom:()=>'', meadow:()=>'', plain:()=>'', room:(t)=>`<path d="M-4,166 H404 L414,190 H-14Z" fill="#dc8e9e"/><rect x="-6" y="190" width="412" height="20" fill="#b9505a"/><rect x="14" y="208" width="14" height="34" fill="#a53e4a"/><rect x="372" y="208" width="14" height="34" fill="#a53e4a"/>`+(t&&t.pizza?`<ellipse cx="200" cy="184" rx="68" ry="12" fill="#f5f2ea"/><ellipse cx="200" cy="182" rx="56" ry="9" fill="#f2bf46"/><path d="M200,182 l-40,-3 M200,182 l30,-8 M200,182 l-10,8 M200,182 l40,6" stroke="#d98f3a" stroke-width="1.5"/><circle cx="178" cy="182" r="3" fill="#d9442e"/><circle cx="214" cy="180" r="3" fill="#d9442e"/><circle cx="226" cy="185" r="3" fill="#d9442e"/>`:''), fridge:()=>'' };
// a character's mouth in scene units (for the bubble's tail)
const dsMouth=(who,c)=>{ if(who==='egg') return [c.x,c.y-62]; const sc=c.s||(who==='girl'||c.kid?.9:who==='dog'?1.1:1.05), fx=c.flip?-1:1, lm=(who==='girl'||c.kid)?[0,-152]:who==='dog'?[52,-46]:[40,-90]; return [c.x+fx*lm[0]*sc, c.fy+lm[1]*sc]; };
// the children of the book (Kursbuch Modul 1/4/5): Jana recoloured; dsLook(html,look) is the ONE place (dsChar for scene characters, dsKid for small kids drawn inside an extra)
function dsLook(h,look){
  if(look==='boy') return h.replace(/<(path|ellipse|rect) class="dspt"[^>]*>(<\/\1>)?/g,'').replaceAll('#2a1d1d','#8a4b2a').replaceAll('#86b56b','#e8793a').replaceAll('#3a9f90','#c45f22').replaceAll('#2f6f6c','#2f4f9a').replaceAll('#2a6461','#27458a');   // Modul 5: Ben (orange shirt, blue trousers, short hair)
  if(look==='tom') return h.replace(/<(path|ellipse|rect) class="dspt"[^>]*>(<\/\1>)?/g,'').replaceAll('#2a1d1d','#4a2f22').replaceAll('#86b56b','#6fb7e6').replaceAll('#3a9f90','#4f97c8').replaceAll('#2f6f6c','#3f5f8a').replaceAll('#2a6461','#37557f');   // Modul 1 song p11: Tom (curly dark hair, light-blue shirt)
  if(look==='friend') return h.replaceAll('#2a1d1d','#8a5a35').replaceAll('#86b56b','#e56d7e').replaceAll('#3a9f90','#c8505f').replaceAll('#2f6f6c','#2f7a76').replaceAll('#2a6461','#2a6c68');   // Modul 4: the friend in the pink sweater
  return h; }
const dsKid=(look,pose,mood)=>`<g class="dsch dsc-girl pose-${pose||'down'} m-${mood||'happy'}">${dsLook(dsGirl(),look)}</g>`;   // a small child inside an extra (playground, cards)

function dsChar(who,c){ const sc=c.s||(who==='girl'?.9:who==='dog'?1.1:1.05); c.fy=c.fy||(c.sit?274:290);
  const g=document.createElementNS(DS_NS,'g'); g.setAttribute('class','dsch dsc-'+who+' pose-'+(c.pose||'down')+' m-'+(c.mood||'happy')+(c.gaze?' look-'+c.gaze:''));
  g.setAttribute('transform',`translate(${c.x},${c.fy}) scale(${(c.flip?-1:1)*sc},${sc})`); g.innerHTML=who==='girl'?dsGirl():who==='dog'?dsDog():dsDino(); if(who==='girl'&&c.look) g.innerHTML=dsLook(g.innerHTML,c.look);   // Ben / Tom / friend: see dsLook
  const body=g.querySelector('.dsbody');
  if(c.prop&&DS_PROP[c.prop]){ const p=document.createElementNS(DS_NS,'g'); const at=c.propAt||(who==='girl'?[72,-124]:[62,-84]); p.setAttribute('transform',`translate(${at[0]},${at[1]}) scale(.78)`); p.innerHTML=DS_PROP[c.prop](); (body.querySelector('.dsarmF')||body).append(p); }   // the held thing moves with the arm
  return g; }
function qxDStory(box,q,s,run){
  const items=q.items; let i=0, bi=0, tok=0, playing=false, done=false; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const wrap=el('div','dsw'); const stageEl=el('div','dsstage'); const dots=el('div','dsdots'); wrap.append(stageEl,dots); box.append(wrap);
  dots.innerHTML=items.map(()=>'<i></i>').join('');
  let cur=null; const live=()=>wrap.isConnected&&qz.list[qz.i]===q&&run===qz.run&&inQ();
  const gest=(sc,who,name)=>{ const g=$('.dsc-'+who,sc.svg); if(!g) return; g.setAttribute('class',g.getAttribute('class').replace(/ g-\w+/g,'')); void g.getBoundingClientRect(); g.setAttribute('class',g.getAttribute('class')+' g-'+name); setTimeout(()=>{ if(g.isConnected) g.setAttribute('class',g.getAttribute('class').replace(/ g-\w+/g,'')); },name==='count'?4300:1700); };   // small gestures that fit the sentence: offer (hand out with the food), nod, shake, hop
  const mood=(sc,who,m)=>{ const g=$('.dsc-'+who,sc.svg); if(g) g.setAttribute('class',g.getAttribute('class').replace(/ m-\w+/,'')+' m-'+m); };
  function tail(sc,b,bub){ const ts=sc.svg.viewBox.baseVal, W=sc.el.clientWidth, H=sc.el.clientHeight; if(!W) return; const k=W/ts.width, ox=ts.x, oy=ts.y, br=bub.getBoundingClientRect(), er=sc.el.getBoundingClientRect(), c=sc.d[b.who];
    const [mx,my]=dsMouth(b.who,c), tx=(mx-ox)*k, ty=(my-oy)*k, l=br.left-er.left, r=br.right-er.left, t=br.top-er.top, bo=br.bottom-er.top, below=ty>(t+bo)/2;
    const bx=Math.min(Math.max(tx,l+16),r-16), y0=below?bo-3:t+3, ey=below?Math.min(ty-6,y0+46):Math.max(ty+6,y0-46), ex=bx+(tx-bx)*.35;
    const p=document.createElementNS(DS_NS,'path'); p.setAttribute('d',`M${bx-8},${y0} L${ex},${ey} L${bx+8},${y0}Z`); p.setAttribute('class','dstail'); sc.tails.append(p); bub._tail=p; }
  function build(k){ const d=items[k], el0=el('div','dsc'), svg=document.createElementNS(DS_NS,'svg'); svg.setAttribute('viewBox',d.cam?`${d.cam[0]} ${d.cam[1]} ${d.cam[2]} ${d.cam[2]*290/400}`:'0 0 400 290'); svg.setAttribute('class','dsvg'); svg.setAttribute('preserveAspectRatio','xMidYMid slice');
    svg.innerHTML=`<rect y="-10" width="400" height="80" fill="${d.bg==='fridge'?'#f4d778':'#f6d97e'}"/><g transform="translate(0,50)">${DS_BG[d.bg]()}</g>`; if(d.girl===undefined) d.girl={x:100}; if(d.dino===undefined) d.dino={x:300};
    const ex=(layer)=>(d.extras||[]).filter(e=>(e.layer||'front')===layer).forEach(e=>{ const x=document.createElementNS(DS_NS,'g'); x.setAttribute('transform',`translate(${e.x},${e.y}) scale(${e.s||1})`); if(e.id) x.setAttribute('class','dsc-'+e.id); x.innerHTML=DS_EX[e.k](); svg.append(x); });
    ex('back'); ['dog','dino','girl'].forEach(w=>{ if(d[w]) svg.append(dsChar(w,d[w])); }); Object.keys(d.kids||{}).forEach(id=>{ const c=d.kids[id]; c.kid=1; const g=dsChar('girl',c); g.setAttribute('class',g.getAttribute('class').replace('dsc-girl','dsc-kid dsc-'+id)); svg.append(g); }); ex('front');   // Kursbuch Modul 5: more children (Ben, Tina ...) as d.kids:{id:{x,fy,s,flip,look,pose,mood}} const fg=document.createElementNS(DS_NS,'g'); fg.setAttribute('transform','translate(0,50)'); fg.innerHTML=DS_FG[d.bg](d.table); svg.append(fg);
    // the dinosaur's own props (held) after the foreground only for the room scenes where it holds food above the table
    el0.append(svg); const tails=document.createElementNS(DS_NS,'svg'); tails.setAttribute('class','dstails'); el0.append(tails);
    const sc={el:el0,svg,tails,d:Object.assign({girl:d.girl,dino:d.dino,dog:d.dog,egg:d.egg},d.kids||{}),bubs:[],item:d}; (d.beats||[]).forEach(b=>{ const bub=el('div','dsb dsb-'+b.who); bub.hidden=true; bub.style.left=b.at[0]+'%'; bub.style.top=b.at[1]+'%'; if(b.w) bub.style.maxWidth=b.w+'%'; const p=el('p','dst'); alToks(p,b.t); bub.append(p); el0.append(bub); sc.bubs.push(bub); { const gs=el('button','qsay dsgs'); gs.type='button'; gs.innerHTML=typeof SAY_LN==='string'?SAY_LN:ICON.sound; gs.onclick=e=>{ e.stopPropagation(); pause(); qSound(R_Q(b.a),b.t); }; p.append(gs); deArLine(bub,b.t,{mode:'in',before:()=>pause(),cls:'deal-b'}); } });
    return sc; }
  const showB=(sc,n,on)=>{ const b=sc.item.beats[n], bub=sc.bubs[n]; sc.item.beats.forEach((o,k)=>{ if(k!==n&&o.who===b.who&&k<n){ sc.bubs[k].hidden=true; if(sc.bubs[k]._tail){ sc.bubs[k]._tail.remove(); sc.bubs[k]._tail=null; } } });   // one speech bubble per speaker at a time (the new line replaces that speaker's old one)
     bub.hidden=false; retail(); setTimeout(retail,150); setTimeout(retail,600); if(on){ bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); } };
  function paintDots(){ $$('i',dots).forEach((x,k)=>x.classList.toggle('on',k===i)); }
  function show(k,full){ const old=cur; i=k; const sc=build(k); sc.el.classList.add('in'); stageEl.append(sc.el); cur=sc; if(old){ old.el.classList.add('out'); setTimeout(()=>old.el.remove(),420); } paintDots();
    if(full) sc.item.beats.forEach((_,n)=>showB(sc,n,false)); setTimeout(()=>sc.item.beats.forEach((b,n)=>{ const bb=sc.bubs[n]; if(!bb.hidden&&bb._tail) { bb._tail.remove(); bb._tail=null; tail(sc,b,bb); } }),60); lnavPaint&&lnavPaint(); }
  const talk=(who,on)=>{ if(!cur) return; const g=$('.dsc-'+who,cur.svg); if(g) g.classList.toggle('talk',on); ['girl','dino','egg'].filter(o=>o!==who).forEach(o=>{ const og=$('.dsc-'+o,cur.svg); if(og) og.classList.remove('talk'); }); };
  let swiped=false;   // the child moved a slide by hand or pressed Stop inside THIS part: the part stays where it is (no automatic move on to the next part); starting a part (opening it, Listen, Again) always auto-slides through all its slides (Ahmed 2026-12-12 item 4)
  const paintRail=()=>{ if(!wrap.isConnected) return; listenRail({on:playing,stop:()=>{ swiped=true; pause(); },play:()=>{ swiped=false; play(); },again}); };
  function pause(){ ++tok; vStop(); playing=false; talk('girl',false); talk('dino',false); talk('egg',false); paintRail(); }
  function again(){ swiped=false; ++tok; vStop(); done=false; bi=0; show(0,false); play(true); }
  async function play(fresh){ const t=++tok; vStop(); playing=true; paintRail(); if(done){ done=false; i=0; bi=0; show(0,false); }
    for(;i<items.length;){ if(!cur||cur.item!==items[i]) show(i,false); const sc=cur, bs=sc.item.beats;
      if(bi===0){ if(sc.item.sfx) playFile(R_Q(sc.item.sfx)).catch(()=>{}); await sleep(fresh?500:350); } if(t!==tok||!live()) return;
      for(;bi<bs.length;bi++){ const b=bs[bi]; if(b.m) Object.keys(b.m).forEach(w=>mood(sc,w,b.m[w])); if(b.g) Object.keys(b.g).forEach(w=>gest(sc,w,b.g[w])); showB(sc,bi,true); talk(b.who,true); if(b.cue) b.cue.at.forEach((ms,n)=>setTimeout(()=>{ if(t===tok) { const e=$$(b.cue.sel,sc.svg)[n]; if(e) e.classList.add('hit'); } },ms));
        dsHiWords(sc.bubs[bi],R_Q(b.a),()=>t===tok); await qSound(R_Q(b.a),b.t); talk(b.who,false); if(t!==tok||!live()) return; await sleep(420); if(t!==tok||!live()) return; }
      await sleep(650+(sc.item.hold||0)); if(t!==tok||!live()) return; if(i+1<items.length){ i++; bi=0; } else break; }
    playing=false; done=true; bi=0; paintRail(); q.solved=true; qStar();
    if(!swiped){ const my=qz.run; setTimeout(()=>{ if(t!==tok||my!==qz.run||swiped||!live()||qz.list[qz.i]!==q) return; const nx=qz.list[qz.i+1]; if(nx&&nx.set&&nx.set.type==='dstory'&&nx.set.book===q.set.book) qGo(qz.i+1); },1100); } }   // a part that read to its end by itself goes on to the next part, which starts by itself
  q.sl={live:()=>live(),i:()=>i,n:items.length,go:d=>{ swiped=true; pause(); const k=Math.max(0,Math.min(items.length-1,i+d)); bi=0; done=false; show(k,true); }};
  wrap.addEventListener('pointerdown',e=>{ if(e.target.closest('.alw')) return; },true);
  const retail=()=>{ if(!cur) return; const W=cur.el.clientWidth,H=cur.el.clientHeight; if(!W) return; const M=6;   // ONE layout for every bubble: inside the picture from the first frame, never overlapping (Arabic lines make them taller; if they cannot fit, the text shrinks a little)
    const place=()=>{ const placed=[]; cur.bubs.forEach((bb,n)=>{ if(bb.hidden) return; const a=cur.item.beats[n].at, w=bb.offsetWidth, h=bb.offsetHeight; let cx=a[0]/100*W, cy=a[1]/100*H; const clamp=()=>{ cx=Math.min(Math.max(cx,w/2+M),W-w/2-M); cy=Math.min(Math.max(cy,h/2+M),H-h/2-M); }; clamp();
        for(let g=0;g<4;g++) placed.forEach(p=>{ const dx=(w+p.w)/2+M-Math.abs(cx-p.cx), dy=(h+p.h)/2+M-Math.abs(cy-p.cy); if(dx>0&&dy>0){ const ny=cy>=p.cy?p.cy+(p.h+h)/2+M:p.cy-(p.h+h)/2-M, nx=cx>=p.cx?p.cx+(p.w+w)/2+M:p.cx-(p.w+w)/2-M, okY=ny-h/2>=M&&ny+h/2<=H-M, okX=nx-w/2>=M&&nx+w/2<=W-M; if(okY&&(!okX||dy<=dx)) cy=ny; else if(okX) cx=nx; else cy=cy>=p.cy?H-h/2-M:h/2+M; } });
        clamp(); placed.forEach(p=>{ if(cur.item.beats[p.n].who===cur.item.beats[n].who) return; if(cx<p.cx-4&&cy<p.cy+Math.min(h,p.h)*.5){ const ny=p.cy+(p.h+h)/2+M; if(ny+h/2<=H*.5) cy=ny; } });   // reading order (Ahmed 2026-12-12): a LATER line never stands left of / above an earlier one of the other speaker: it moves below it
        placed.push({cx,cy,w,h,n}); bb.style.left=cx+'px'; bb.style.top=cy+'px'; bb.style.maxWidth=cur.item.beats[n].w?cur.item.beats[n].w+'%':''; });
      return placed.some((p,i)=>placed.some((o,j)=>j<i&&Math.abs(p.cx-o.cx)<(p.w+o.w)/2&&Math.abs(p.cy-o.cy)<(p.h+o.h)/2)); };
    for(const k of [1,.92,.84,.76,.68,.6]){ cur.el.style.setProperty('--dsk',k); if(!place()) break; }
    cur.bubs.forEach((bb,n)=>{ if(bb._tail){ bb._tail.remove(); bb._tail=null; } if(!bb.hidden) tail(cur,cur.item.beats[n],bb); }); }; new ResizeObserver(retail).observe(stageEl); document.addEventListener('dear',()=>setTimeout(retail,80));
  window.dstoryStop=()=>{ if(wrap.isConnected) pause(); };   // core.js stopVoice: leaving to the map / another tab / the subjects page ends the dialog run (its pending beats and pauses see a new token)
  $('#lesson').classList.add('qrail'); show(0,false); paintRail(); box._after=()=>{ swiped=false; play(true); };
}

// Kursbuch Modul 3 p20 ex1 «Hör zu und zeig mit»: the table seen from above with the six foods and the crumb trail (Brot - Kuchen - Eis - Schokolade - Pizza - Salat); ftab<n> rings food n (Ahmed 2026-12-10)
const DS_FTAB_P=[[108,84],[88,176],[200,224],[312,206],[306,100],[204,62]];   // Brot Kuchen Eis Schokolade Pizza Salat
const DS_FTAB_F=[
 ()=>`<g transform="rotate(-8)"><path d="M-42,-8 Q-40,-26 -10,-27 L30,-23 Q46,-18 46,0 Q46,17 28,19 L-24,19 Q-44,17 -42,-8Z" fill="#e9c58c" stroke="#9c6a2f" stroke-width="2.5"/><path d="M28,-22 Q46,-17 46,0 Q46,15 28,19 Q18,0 28,-22Z" fill="#f8e8b6" stroke="#9c6a2f" stroke-width="2"/><path d="M-24,-18 q6,8 4,22 M-8,-20 q6,8 4,24 M8,-18 q6,8 4,22" stroke="#c28b45" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`,
 ()=>`<g><ellipse cy="14" rx="58" ry="30" fill="#bfe0f2" stroke="#8fb8d0" stroke-width="2"/><path d="M-40,8 Q-44,-14 -18,-24 Q0,-30 18,-24 Q44,-14 40,8 Q40,26 0,28 Q-40,26 -40,8Z" fill="#a8622e" stroke="#6b3a1a" stroke-width="2.5"/><ellipse cy="-14" rx="15" ry="8" fill="#6b3a1a"/><path d="M-8,-4 Q0,2 8,-4 L12,22 Q0,28 -12,22Z" fill="#f6dc9a" stroke="#6b3a1a" stroke-width="2"/><circle cx="-3" cy="10" r="3.5" fill="#7a4220"/><circle cx="5" cy="17" r="3" fill="#7a4220"/></g>`,
 ()=>`<g><path d="M-34,0 h68 q-4,28 -34,28 q-30,0 -34,-28z" fill="#e1e27a" stroke="#8a8f2a" stroke-width="2.5"/><circle cx="-16" cy="-6" r="17" fill="#fff" stroke="#c9c2cf" stroke-width="2"/><circle cx="8" cy="-4" r="17" fill="#f0a0c4" stroke="#c46a92" stroke-width="2"/><circle cx="18" cy="-14" r="16" fill="#5a3322" stroke="#3a2014" stroke-width="2"/></g>`,
 ()=>`<g transform="rotate(26)"><rect x="-46" y="-19" width="92" height="38" rx="3" fill="#f5d3b8" stroke="#b96a4a" stroke-width="2.5"/><rect x="-36" y="-11" width="72" height="22" fill="#6a3b25"/><path d="M-12,-11 v22 M12,-11 v22 M-36,0 h72" stroke="#4a2616" stroke-width="2"/><rect x="-46" y="-3" width="92" height="6" fill="#ec8fa8" opacity=".85"/></g>`,
 ()=>`<g><ellipse rx="56" ry="31" fill="#6b4a2c"/><ellipse rx="49" ry="26" fill="#f2c850"/><g fill="#d9442e"><ellipse cx="-22" cy="-8" rx="6" ry="4"/><ellipse cx="14" cy="-12" rx="6" ry="4"/><ellipse cx="26" cy="6" rx="6" ry="4"/><ellipse cx="-8" cy="10" rx="6" ry="4"/></g><g fill="#5a9a3a"><ellipse cx="2" cy="-2" rx="5" ry="3"/><ellipse cx="-30" cy="6" rx="5" ry="3"/><ellipse cx="34" cy="-4" rx="4" ry="3"/></g><path d="M0,0 L49,0 M0,0 L-49,0 M0,0 L35,-18 M0,0 L-35,-18 M0,0 L35,18 M0,0 L-35,18" stroke="#d9a83a" stroke-width="1.6"/></g>`,
 ()=>`<g><circle r="28" fill="#7cc24a" stroke="#3f7f2a" stroke-width="2.5"/><path d="M-20,-6 Q0,-24 20,-6 M-22,8 Q0,-6 22,8 M0,-26 V24 M-12,-18 Q-16,0 -10,18 M12,-18 Q16,0 10,18" stroke="#b6e07c" stroke-width="3" fill="none" stroke-linecap="round"/></g>`];
const DS_FTAB_CRUMB=[[96,128],[104,138],[112,150],[130,196],[152,210],[170,222],[246,228],[270,232],[290,228],[322,168],[318,150],[312,136],[276,84],[258,76],[240,66],[228,70]];
const dsFtab=(n)=>()=>`<g><rect x="-20" y="-30" width="440" height="330" fill="#cfe9f3"/><path d="M62,34 H342 L398,256 H2Z" fill="#e5a53f" stroke="#a8691b" stroke-width="3" stroke-linejoin="round"/><path d="M2,256 H398 V274 H2Z" fill="#b9791f"/>`+
 DS_FTAB_CRUMB.map(c=>`<ellipse cx="${c[0]}" cy="${c[1]}" rx="4" ry="2.6" fill="#f6ecd2"/>`).join('')+
 DS_FTAB_F.map((f,k)=>`<g transform="translate(${DS_FTAB_P[k][0]},${DS_FTAB_P[k][1]})">${f()}</g>`).join('')+
 (n>=0?`<ellipse class="dspulse" cx="${DS_FTAB_P[n][0]}" cy="${DS_FTAB_P[n][1]}" rx="${n===4?72:n===1?72:62}" ry="${n===3?44:42}" fill="rgba(255,240,120,.30)" stroke="#fff" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>`:'')+`</g>`;
for(let n=-1;n<6;n++) DS_EX['ftab'+(n<0?'x':n)]=dsFtab(n);
DS_EX.leaf=()=>`<g transform="rotate(-25)"><path d="M-16,0 Q-12,-14 2,-15 Q16,-12 15,2 Q10,12 -6,10 Q-14,8 -16,0Z" fill="#7cc24a" stroke="#3f7f2a" stroke-width="1.8"/><path d="M-12,1 Q0,-4 12,0" stroke="#b6e07c" stroke-width="2" fill="none"/></g>`;
DS_EX.icebowl=()=>`<g><path d="M-18,0 h36 q-3,14 -18,14 q-15,0 -18,-14z" fill="#e1e27a" stroke="#8a8f2a" stroke-width="2"/><ellipse cy="0" rx="18" ry="4" fill="#fff6d0"/><path d="M4,-2 L26,-22" stroke="#a9b0b8" stroke-width="3" stroke-linecap="round"/></g>`;

DS_PROP.pen=()=>`<g transform="rotate(-35)"><rect x="-3" y="-20" width="6" height="32" rx="2" fill="#2f5fa8"/><path d="M-3,12 L0,21 L3,12Z" fill="#222"/></g>`;
DS_PROP.penred=()=>`<g transform="rotate(-35)"><rect x="-3" y="-20" width="6" height="32" rx="2" fill="#d9363e"/><path d="M-3,12 L0,21 L3,12Z" fill="#222"/></g>`;
// Kursbuch p25 ex3 «Hör zu und zeig mit»: the coloured numbers 1-6 of the book, the named one is ringed (nrow<n>); ex4: the same row lights number by number while Dino claps (nclap, cue .dsnum)
const dsNrow=(hl,cls)=>()=>`<g>`+DS_NUMC.slice(0,6).map((c,i)=>`<g class="${cls||''}" transform="translate(${i*62},0)"><text class="${cls?'dsnt':''}" x="0" y="0" font-family="'Arial Rounded MT Bold',Arial,sans-serif" font-weight="800" font-size="${(cls&&(i===0||i===3))?74:58}" fill="${c}">${i+1}</text></g>`).join('')+(hl>=0?`<ellipse class="dspulse" cx="${hl*62+19}" cy="-21" rx="33" ry="40" fill="rgba(255,240,120,.30)" stroke="#fff" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>`:'')+`</g>`;
for(let n=0;n<6;n++) DS_EX['nrow'+n]=dsNrow(n);
DS_EX.nclap=dsNrow(-1,'dsnum');
// Kursbuch Modul 7 + 8 listening parts moved into the Lesson (Ahmed 2026-12-10): p45 ex6 (zoo picture, the named animal is ringed), p45 ex7 (Dino points at the picture on the table), p50 ex1 (8 body photos), p52 ex3 (11 singular/plural pairs). The book picture sits in a thin white frame, the named part is ringed (same ring as cards/pg).
const dsImgRing=(file,iw,ih,W,x0,y0,hot)=>()=>{ const H=W*ih/iw;
  return `<g><image href="data/pics/${file}" x="${x0}" y="${y0}" width="${W}" height="${H}" preserveAspectRatio="none"/><rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="#fff" stroke-width="4"/>`
   +(hot?`<rect class="dspulse" x="${x0+hot[0]*W/100-3}" y="${y0+hot[1]*H/100-3}" width="${hot[2]*W/100+6}" height="${hot[3]*H/100+6}" rx="8" fill="rgba(255,240,120,.22)" stroke="#e8453c" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`:'')+`</g>`; };
const DS_ZOO_HOT=[[48.8,76.1,14.4,16.9],[77.6,71.1,11.2,25.9],[68.8,29.3,19.2,15.9],[65.6,50.2,12,26.9],[10,60.2,8,15.9],[23.5,42.8,9.6,10]];   // Affe, Känguru, Robbe, Zebra, Papagei, Schildkröte
for(let n=0;n<6;n++) DS_EX['zoo'+n]=dsImgRing('de-k7-szene.jpg',600,482,262,69,6,DS_ZOO_HOT[n]);
const DS_KB_HOT=(()=>{ const cx=[0,25.5,50.7,76],cy=[0,52]; return [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]].map(([c,r])=>[cx[c],cy[r],24,47.5]); })();   // Auge Mund Bein Kopf Finger Ohr Nase Hand
for(let n=0;n<8;n++) DS_EX['kbody'+n]=dsImgRing('de-k8-koerper.jpg',600,200,388,6,30,DS_KB_HOT[n]);
const DS_PAIR_HOT=[[0,0,15.8,45.5],[16,0,15.5,45.5],[34,0,15.7,45.5],[68.2,0,15.4,45.5],[84,0,15.4,45.5],[0,56,14.9,43],[15.2,56,14.9,43],[32.6,56,15,43],[47.9,56,15,43],[65.2,56,14.8,43],[80.3,56,15,43]];   // Auge Augen Finger Ohr Ohren Hand Hände Bein Beine Arm Arme
for(let n=0;n<11;n++) DS_EX['kpair'+n]=dsImgRing('de-k8-paare.jpg',600,184,392,4,36,DS_PAIR_HOT[n]);
DS_EX.zmap=()=>`<g><path d="M-170,0 L170,0 L196,56 L-196,56Z" fill="#c98f4a" stroke="#8a5a22" stroke-width="3"/><rect x="-196" y="56" width="392" height="10" fill="#a9712d"/><g transform="matrix(1,-.1,.28,1,0,-4)"><image href="data/pics/de-k7-szene.jpg" x="-96" y="-124" width="192" height="154" preserveAspectRatio="none"/><rect x="-96" y="-124" width="192" height="154" fill="none" stroke="#fff" stroke-width="4"/></g></g>`;
/* Word-by-word teaching colours (Ahmed 2026-12-12): while a bubble line is spoken each word of it lights in its own colour (--ds-hl-1..4), timed over the clip length by letters. */
function dsHiWords(bub,src,alive){ const sp=[...bub.querySelectorAll('.dst .alw')]; if(!sp.length) return; sp.forEach(x=>x.classList.remove('dshl','dshl1','dshl2','dshl3','dshl4'));
  const w=sp.map(x=>Math.max(2,x.textContent.length)), tot=w.reduce((a,b)=>a+b,0);
  new Promise(res=>{ try{ const a=new Audio(); a.preload='metadata'; a.onloadedmetadata=()=>res(a.duration*1000||0); a.onerror=()=>res(0); a.src=src; }catch(e){ res(0); } setTimeout(()=>res(0),900); }).then(d=>{ d=d>200?d:sp.length*420; let at=d*.06; const span=d*.88; sp.forEach((x,k)=>{ const t0=at; at+=span*w[k]/tot; setTimeout(()=>{ if(!alive()) return; sp.forEach(y=>y.classList.remove('dshl','dshl1','dshl2','dshl3','dshl4')); x.classList.add('dshl','dshl'+(k%4+1)); },t0); }); setTimeout(()=>{ sp.forEach(y=>y.classList.remove('dshl','dshl1','dshl2','dshl3','dshl4')); },d+80); }); }
QM.dstory={sheet:'box', own:1, noword:1, notsay:1, bulb:0, draw:qxDStory};

// Kursbuch Modul 5 + 6 listening parts moved into the Lesson (Ahmed 2026-12-10): p32 ex1 (climb/paint/hop/run), p35 ex6 (the playground, the named apparatus is ringed), p37 ex2 (the four family cards, the named one is ringed)
DS_EX.pjar=()=>`<g><path d="M-9,-3 h18 l-2,-14 h-14z" fill="#e9f4fb" stroke="#7aa7c2" stroke-width="2"/><rect x="-9" y="-20" width="18" height="5" rx="2" fill="#e8668a"/><circle cx="0" cy="-9" r="4" fill="#3b9ad0"/></g>`;   // paint jar on the table
DS_EX.hoppad=()=>`<g><ellipse cx="0" cy="0" rx="64" ry="13" fill="#e85d92" stroke="#b83a6c" stroke-width="2.5"/><ellipse cx="0" cy="-2" rx="52" ry="9" fill="#f58ab4"/></g>`;   // the pink hopping mat
DS_EX.speed=()=>`<g stroke="#8a7a68" stroke-width="3.5" stroke-linecap="round" fill="none"><path class="dsx-run" d="M0,-120 h46"/><path class="dsx-run" style="animation-delay:.15s" d="M-14,-90 h60"/><path class="dsx-run" style="animation-delay:.3s" d="M4,-60 h42"/><path class="dsx-run" style="animation-delay:.1s" d="M-8,-30 h52"/></g>`;   // running: speed lines behind Jana
const dsPgG=228;   // ground line of the playground (the lower strip stays free for Dino + his bubble)
const dsPgRing=(n)=>{ const G=dsPgG, R=[[85,G-56,46,60],[150,G-46,40,54],[240,G-48,60,62],[350,G-28,56,38]][n]; return `<ellipse class="dspulse" cx="${R[0]}" cy="${R[1]}" rx="${R[2]}" ry="${R[3]}" fill="rgba(255,240,120,.30)" stroke="#fff" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`; };
const dsPg=(n)=>()=>{ const G=dsPgG, k=.5, K=(look,pose,x,fy,s)=>`<g transform="translate(${x},${fy}) scale(${s})">${dsKid(look,pose,'joy')}</g>`;
  return `<g transform="translate(85,${G}) scale(${k})">${DS_EX.swing()}</g>${K('','hold',85,G-100*k+65*k,.72*k)}<g transform="translate(85,${G}) scale(${k})">${DS_EX.swingseat()}</g>`
   +`<g transform="translate(150,${G}) scale(${k})">${DS_EX.frame()}</g>${K('boy','hold',150-10*k,G-38*k,.7*k)}`
   +`<g transform="translate(240,${G}) scale(${k})">${DS_EX.slide()}</g>${K('friend','down',240-40*k,G-112*k,.55*k)}`
   +`<g transform="translate(350,${G}) scale(.46)">${DS_EX.seesaw()}</g>${K('tom','down',350-92*.46,G-60*.46,.72*.46)}`+dsPgRing(n); };
for(let n=0;n<4;n++) DS_EX['pg'+n]=dsPg(n);
const dsCardRing=(n)=>`<rect class="dspulse" x="${n*76-5}" y="-5" width="78" height="196" rx="12" fill="rgba(255,240,120,.25)" stroke="#e8453c" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`;
const dsCards=(n)=>()=>['vater','mutter','bruder','schwester'].map((k,i)=>`<g transform="translate(${i*76},0)"><rect x="0" y="0" width="68" height="186" rx="9" fill="#d7ecf2" stroke="#f0b24a" stroke-width="5"/><rect x="2" y="140" width="64" height="44" rx="6" fill="#9bd16a"/><g transform="translate(34,178) scale(.78)">${DS_PER[k]()}</g></g>`).join('')+dsCardRing(n);
for(let n=0;n<4;n++) DS_EX['cards'+n]=dsCards(n);
;
/* ===== js/quiz-math.js ===== */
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
;
/* ===== js/math-draw.js ===== */
/* WORDS tab of the maths lessons (Ahmed 2026-11-18): the picture of a word is DRAWN here from its spec (no picture files):
   img "data:draw,num,N,ar|en" = the numeral (Arabic or English digits) in a lesson colour; "data:draw,pos,K,N,ar|en" = N cats in a row with the K-th ringed (Arabic: the front is at the RIGHT, the cats face the other way).
   "data:draw,cmp,size|len,big|long|small|short,ar|en" (2026-11-20, bigger/smaller, longer/shorter words) = an elephant and a mouse / two pencils of different length from the library, the asked one ringed (Arabic: mirrored order).
   Called once when a lesson with such words opens (lesson.js openLesson). */
const M_DIG='٠١٢٣٤٥٦٧٨٩', M_NUMCOL=['#E0412C','#2A7FD8','#F2B321','#2FA8A0','#8A5CC9','#F08A2C','#3FA34D','#D8396B','#E0412C','#8A5CC9'];
function mDrawLoad(src){ return new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }
async function mVocabPics(L){
  const pic=n=>mDrawLoad(new URL((L.base||'')+'../../pics/'+n+'.png',document.baseURI).href), cat=await pic('cat'), ff=getComputedStyle(document.body).fontFamily||'sans-serif';
  for(const v of L.vocab||[]){
    const m=/^data:draw,(num|pos|cmp),(.*)$/.exec(v.img||''); if(!m) continue; const a=m[2].split(','), c=document.createElement('canvas'), x=c.getContext('2d');
    if(m[1]==='cmp'){ const kind=a[0], big=a[1]==='big'||a[1]==='long', ar=a[2]==='ar', W=900, H=300; c.width=W; c.height=H; x.fillStyle='#fff'; x.beginPath(); x.roundRect(0,20,W,H-40,36); x.fill();
      x.strokeStyle='#E8457A'; x.lineWidth=12;
      if(kind==='size'){ const [e,mo]=await Promise.all([pic('elephant'),pic('mouse')]); if(e&&mo){ const eh=200, ew=eh*e.width/e.height, mh=84, mw=mh*mo.width/mo.height, gap=90, x0=(W-ew-mw-gap)/2, ex=ar?W-x0-ew:x0, mx=ar?x0:x0+ew+gap;
          x.drawImage(e,ex,H-40-eh,ew,eh); x.drawImage(mo,mx,H-40-mh,mw,mh); const bx=big?ex:mx, bw=big?ew:mw, bh=big?eh:mh; x.beginPath(); x.ellipse(bx+bw/2,H-40-bh/2,bw/2+18,bh/2+16,0,0,Math.PI*2); x.stroke(); } }
      else { const p0=await pic('len-pen-green'); if(p0){ const L1=760, L2=380, h=L1*p0.height/p0.width, hs=L2*p0.height/p0.width, y1=70, y2=170, x1=ar?W-30-L1:30, x2=ar?W-30-L2:30; x.drawImage(p0,x1,y1,L1,h); x.drawImage(p0,x2,y2,L2,hs);
          const tx=big?x1:x2, tw=big?L1:L2, ty=big?y1:y2, th=big?h:hs; x.beginPath(); x.roundRect(tx-14,ty-14,tw+28,th+28,22); x.stroke(); } } }
    else if(m[1]==='num'){ const n=+a[0], ar=a[1]==='ar', t=ar?String(n).split('').map(d=>M_DIG[+d]).join(''):String(n); c.width=520; c.height=420; x.textAlign='center'; x.textBaseline='middle';
      let fs=n>9?260:330; x.font=`700 ${fs}px ${ff}`; x.lineJoin='round'; x.lineWidth=26; x.strokeStyle='#fff'; x.strokeText(t,260,225); x.fillStyle=M_NUMCOL[(n-1)%10]; x.fillText(t,260,225); }
    else { const k=+a[0], n=+a[1], ar=a[2]==='ar', W=900, H=300; c.width=W; c.height=H; x.fillStyle='#fff'; x.beginPath(); x.roundRect(0,40,W,H-80,36); x.fill();
      const sw=(W-60)/n, ih=H-120; for(let i=0;i<n;i++){ const cx=30+sw*(i+.5); if(cat){ const w=Math.min(sw*.86,ih*cat.width/cat.height), h=w*cat.height/cat.width; x.save(); x.translate(cx,H-52); if(ar) x.scale(-1,1); x.drawImage(cat,-w/2,-h,w,h); x.restore(); } }
      const i=ar?n-k:k-1, cx=30+sw*(i+.5); x.strokeStyle='#E8457A'; x.lineWidth=12; x.beginPath(); x.ellipse(cx,H/2,Math.min(sw*.52,70),ih/2+14,0,0,Math.PI*2); x.stroke(); }
    v.img=c.toDataURL('image/png'); }
}
;
/* ===== js/math-explain.js ===== */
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
function mxPlayRail(on,go){ if(inQ()){ if(window.mxQrail) window.mxQrail(on); return; } listenRail({on,play:()=>{ rd.slideAuto=true; go(); },again:()=>{ rd.slideAuto=true; mx.all++; mx.run++; vStop(); go(); },
  stop:()=>{ rd.slideAuto=false; mx.all++; mx.run++; vStop(); mxPlayRail(false,go); },extra:mxTool()}); }
const mxAll=async()=>{ mxPlayRail(true,mxAll); const tk=await mxSeq($$('.mxgrid .mxrow')); if($('.mxgrid')) mxPlayRail(false,mxAll); if(tk) mxNext(tk); };

const mxTool=()=>LESSON.tool?[{kind:'tool',icon:'arcs',label:toolName(LESSON.tool),click:()=>toolOpen(LESSON.toolN)}]:[];
;
/* ===== js/math-ar.js ===== */
/* MATH IN ARABIC (math-ar, عام curriculum; Ahmed 2026-11-13: the Arabic book as it is, right to left).
   Digits: the data keeps ASCII digits (0-9, so every template and answer check stays the same); everything the child SEES in a math-ar screen is shown as ٠-٩ here:
   one observer turns the digits of every text node (HTML + SVG) into Arabic-Indic digits, only while a math-ar subject is open. Inputs are never touched.
   A script that compares shown text with a value must turn it back first: arDigitsBack(). The mirroring of lines, number lines and scenes is in the templates (css/math.css .mlrtl, explainer SC.mir). */
(function(){
  const AD='٠١٢٣٤٥٦٧٨٩', on=()=>typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.rtl&&/^math/.test(SUBJECT.id);
  const cv=s=>s.replace(/[0-9]/g,d=>AD[d]);
  window.arDigitsBack=s=>String(s).replace(/[٠-٩]/g,d=>AD.indexOf(d));
  function fixNode(n){
    if(n.nodeType===3){ if(/[0-9]/.test(n.nodeValue)){ const p=n.parentNode; if(p&&/^(INPUT|TEXTAREA|SCRIPT|STYLE)$/i.test(p.nodeName)) return; n.nodeValue=cv(n.nodeValue); } return; }
    if(n.nodeType!==1||/^(SCRIPT|STYLE|INPUT|TEXTAREA)$/i.test(n.nodeName)) return;
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT); let t; const L=[]; while((t=w.nextNode())) L.push(t); L.forEach(fixNode);
  }
  function start(){
    new MutationObserver(ms=>{ if(!on()) return; for(const m of ms){ if(m.type==='characterData') fixNode(m.target); else m.addedNodes.forEach(fixNode); } })
      .observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
;
/* ===== js/book.js ===== */
/* BOOK PAGES — jump to the part of the app that matches a page of the school book.
   Each lesson in subject.json can say which book pages each tab covers:
     "pages": { "read": [8], "words": [9], "quiz": [10, 11], "workbook": [4, 5] }
   (read / words / quiz = pages of the student's Book; workbook = pages of the Workbook, they open the Workbook questions)
   A round book button (map + lesson headers) opens a number pad; Go opens that lesson and tab
   (for Questions, at the first question from that page). The lesson header shows the page of the tab in use. */
function bookIndex(){
  const out=[]; (COURSE&&COURSE.subjects||[]).filter(s=>s.lessons).forEach(s=>s.lessons.forEach(l=>{
    if(!l.file||!l.pages) return;
    Object.entries(l.pages).forEach(([t,ps])=>[].concat(ps).forEach(p=>out.push({page:+p,tab:t,lesson:l,subject:s})));
    (l.weekly||[]).filter(w=>w.page).forEach(w=>[].concat(w.page).forEach(p=>out.push({page:+p,tab:w.tab||'workbook',lesson:l,subject:s,exam:w})));   // "page" may list several pages; "tab":"quiz" = pages of the school Book (default: the Workbook)   // a weekly assessment is a book page too: the picker opens its exam paper
  }));
  return out;
}
const TABNAME=Object.fromEntries(Object.entries(TABDEF).map(([k,d])=>[k,d.part||d.bar]));

// the book page of the tab in use, in the same style and spot as the page on the Questions sheet:
// pinned to the top-right corner of the stage in every tab (on the Lesson picture it sits on a small paper chip, or in the reading card's corner when the card or the book picture is there). Questions show their own page per question set.
function bookTag(){
  if(!LESSON||inQ()) return;   // the Questions sheets say their own page (qGo)
  const m=SUBJECT&&SUBJECT.lessons.find(l=>l.id===LESSON.id), ps=m&&m.pages&&[].concat(m.pages[tab]||[]);
  if(!(ps&&ps.length)) return footPage(null);
  // a lesson read in several pages: show the book page of the page on screen (lesson.json "pageNums" can list them when they differ from the book pages)
  const np=tab==='read'&&LESSON.pages>1?LESSON.pages:0, pn=np&&(LESSON.pageNums||ps);
  footPage(np?pn[Math.min(rd.page-1,pn.length-1)]:ps.length>1?ps[0]+'–'+ps[ps.length-1]:ps[0]);
}
// the book page of what is on screen: bottom right corner, in the tab bar's row
function footPage(n){
  let t=$('#pageTag');
  if(n==null||n===''){ if(t) t.remove(); return; }
  if(!t){ t=el('button','pgtag'); t.id='pageTag'; t.addEventListener('click',()=>bookPad()); $('#lmeta .lm-l').append(t); }
  t.setAttribute('aria-label','Book page '+n); t.innerHTML=ICON.book+`<span>${isAr()?'ص ':'p. '}${num(n)}</span>`;
}

/* LESSON NAV — above the tabs: the parts of the page (top row) and the pages of the book in use (second row), each with Previous / Next arrows.
   Questions-style tabs (Q, Booklet, PTS, English AL lessons): pages = the book pages that have questions, parts = the exercises of the page on screen.
   Lesson tab with several pages: the pages of the lesson. Anything else (one page only) shows no rows. */
function lnavModel(){
  if(!LESSON) return {};
  if(inQ()){
    const cur=qz.list[qz.i]; if(!cur) return {};
    const pg=[], sec=[], cp=cur.set.page, cg=qGrp(cur.set);
    qz.list.forEach((q,i)=>{ const p=q.set.page; if(p!=null&&!pg.some(x=>x.n===p)) pg.push({n:p,i}); });
    qz.list.forEach((q,i)=>{ if(q.set.page!==cp) return; const g=qGrp(q.set); if(!sec.some(x=>x.g===g)) sec.push({g,i,l:q.set.part||(q.set.ex!=null?num(q.set.ex):q.set.model||num(sec.length+1))}); });
    const pi=pg.findIndex(x=>x.n===cp), jump=i=>{ hideHint(); blip(600); qz.busy=false; qGo(i,true); };
    return {pages:pg.map(x=>({l:num(x.n),on:x.n===cp,go:()=>jump(x.i)})), secs:sec.length>1||(sec[0]&&pg.length>0)?sec.map(x=>({l:x.l,on:x.g===cg,go:()=>jump(x.i)})):[],
      pPrev:pi>0&&(()=>jump(pg[pi-1].i)), pNext:pi>=0&&pi<pg.length-1&&(()=>jump(pg[pi+1].i)),
      sPrev:cur.sl&&cur.sl.live()&&cur.sl.i()>0?()=>cur.sl.go(-1):qSetStart(-1)>=0&&(()=>qSet(-1)),   // Q&A slides (quiz-letters.js qxQAAll): a swipe moves the slides first
      sNext:cur.sl&&cur.sl.live()&&cur.sl.i()<cur.sl.n-1?()=>cur.sl.go(1):qSetStart(1)>=0&&(()=>qSet(1))};
  }
  if(tab==='read'&&nPages()>1){
    const m=SUBJECT.lessons.find(l=>l.id===LESSON.id), ps=LESSON.pageNums||(m&&m.pages&&[].concat(m.pages.read||[]))||[];
    return {pages:Array.from({length:nPages()},(_,k)=>({l:num(ps[k]!=null?ps[k]:k+1),on:k+1===rd.page,go:()=>readGo(k+1-rd.page)})), secs:[],
      pPrev:rd.page>1&&(()=>readGo(-1)), pNext:rd.page<nPages()&&(()=>readGo(1))};
  }
  return {};
}
/* DOTS (replace the old page / part number rows): one small dot per exercise group of the questions (or per page of a lesson read in several pages),
   the one in use is solid white, the others light white; tap a dot, drag the strip, or swipe the page to move between them. No numbers. */
let LM={prev:null,next:null};
function lnavPaint(){
  const d=$('#lmDots'); if(!d) return; const md=lnavModel(), q=inQ();
  // questions: ONE dot per QUESTION (a gap between exercise groups, lit once answered right), same look as Easy Words (Ahmed 2026-11-16: the stars above the question are gone)
  const items=q?qz.list.map((x,i)=>{ const s=$(`.qdots i[data-i="${i}"]`); return {on:i===qz.i,gs:i>0&&qGrp(x.set)!==qGrp(qz.list[i-1].set),done:!!(s&&s.classList.contains('got')),go:()=>{ hideHint(); blip(600); qz.busy=false; qGo(i,true); }}; })
    :(md.pages||[]);
  if(q){ const cur=qz.list[qz.i], stepQ=k=>(k>0?qz.i<qz.list.length-1:qz.i>0)?()=>{ hideHint(); blip(600); qz.busy=false; qGo(qz.i+k,true); }:null;   // a swipe moves between single questions, never groups
    LM.prev=cur&&cur.sl&&cur.sl.live()&&cur.sl.i()>0?()=>cur.sl.go(-1):stepQ(-1); LM.next=cur&&cur.sl&&cur.sl.live()&&cur.sl.i()<cur.sl.n-1?()=>cur.sl.go(1):stepQ(1); }
  else { LM.prev=md.sPrev||md.pPrev||null; LM.next=md.sNext||md.pNext||null; }
  d.classList.toggle('qd',!!q);
  d.hidden=items.length<2; if(d.hidden){ d.innerHTML=''; } else {
    d.innerHTML=items.map((it,k)=>`<button class="ldot${it.on?' on':''}${it.done?' done':''}${it.gs?' gs':''}" aria-label="${k+1}"></button>`).join('');
    $$('.ldot',d).forEach((b,k)=>b.addEventListener('click',()=>{ if(!items[k].on) items[k].go(); }));
    const on=$('.ldot.on',d); if(on) d.scrollLeft=on.offsetLeft-d.clientWidth/2+on.offsetWidth/2; }
  const hb=$('#lmeta .qhelpb'); if(hb&&!inQ()) hb.hidden=true;
}
function lnavFit(){}
const dotsStep=k=>{ const f=k>0?LM.next:LM.prev; if(f) f(); };
// drag the dots strip with the mouse / finger (touch scrolls it natively), and swipe the page itself (only from empty places, never from an answer or a picture)
(function(){
  const d=$('#lmDots'); let dn=null;
  d.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse') dn={x:e.clientX,l:d.scrollLeft,m:false}; });
  addEventListener('pointermove',e=>{ if(dn){ const dx=e.clientX-dn.x; if(Math.abs(dx)>4) dn.m=true; d.scrollLeft=dn.l-dx; } });
  addEventListener('pointerup',()=>{ if(dn&&dn.m){ d.addEventListener('click',e=>e.stopPropagation(),{capture:true,once:true}); } dn=null; });
})();
/* THE ONE PAGER (RULES.md "Swipe"): swipe / drag (finger or mouse) left or right from ANY place of the page area (under the road down to above the tabs: .mid + the dots row)
   = next / previous page through LM (dots model: reading pages, story pages, question groups, words). Per-screen code never adds its own swipe. */
(function(){
  const L=$('#lesson'); let sw=null, moved=false;
  const own='input,textarea,select,.qlk,.qxtile,.qlink,.xlink,.qbd,.board,.spot,.lm-dots,.tabs,[data-noswipe],.alchip,.xpick,.dragging';   // elements that use the drag themselves
  const inArea=t=>t.closest('.mid,.lmeta');
  L.addEventListener('pointerdown',e=>{ moved=false; sw=(e.button||!inArea(e.target)||e.target.closest(own))?null:{x:e.clientX,y:e.clientY}; });
  L.addEventListener('pointerup',e=>{ if(!sw) return; const dx=e.clientX-sw.x, dy=e.clientY-sw.y; sw=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){ moved=true; dotsStep(dx<0?1:-1); } });
  L.addEventListener('pointercancel',()=>{ sw=null; });
  L.addEventListener('click',e=>{ if(moved){ e.stopPropagation(); e.preventDefault(); moved=false; } },true);
})();
addEventListener('resize',()=>{ clearTimeout(bookTag.t); bookTag.t=setTimeout(()=>{ if($('#pageTag')) bookTag(); lnavPaint(); },200); });

/* the book picker: the books of this subject (Book, Workbook, Booklet ...) on top, under them the pages of the chosen book; tap a page to go there.
   A lesson's "pages" can name any other book as a key, e.g. "booklet":[3,4] (its questions are the sets with "book":"booklet"). */
const BOOKOF=t=>t==='read'||t==='words'||t==='quiz'?'book':t;
const BOOKNAME=k=>({book:'Book',workbook:'PTS'}[k]||k[0].toUpperCase()+k.slice(1));
function booksOf(s=SUBJECT){ const ks=[...new Set(bookIndex().filter(e=>e.subject===s).map(e=>BOOKOF(e.tab)))];
  return ks.sort((a,b)=>(['book','workbook'].indexOf(a)+1||9)-(['book','workbook'].indexOf(b)+1||9)); }
function bookPages_(k){ const seen={}; bookIndex().filter(e=>e.subject===SUBJECT&&BOOKOF(e.tab)===k).sort((a,b)=>a.page-b.page).forEach(e=>{ if(!seen[e.page]) seen[e.page]=e; }); return Object.values(seen); }
function bookPad(){
  hideHint(); let o=$('#pagePad');
  if(!o){
    o=el('div','overlay','<div class="rays"></div>'); o.id='pagePad'; o.hidden=true;
    o.insertAdjacentHTML('beforeend',`<div class="popup pagepad" role="dialog" aria-label="Books"><h2 class="outline big">Pages</h2><div class="pp-books"></div><div class="pp-pages"></div></div>`);
    document.body.append(o);
    o.addEventListener('click',e=>{ if(e.target===o) o.hidden=true; });
  }
  const ks=booksOf(); if(!ks.length) return;
  const inTab=inQ()&&typeof qz!=='undefined'?qz.src:BOOKOF(tab), cur=ks.includes(inTab)?inTab:ks[0];
  bookList(cur); o.hidden=false; spinRays(o);
  if(anim) G.from('#pagePad .pagepad',{scale:.9,opacity:0,duration:TM('--t-pop',.22),ease:'power2.out',clearProps:'transform,opacity'});
}
function bookList(k){
  const o=$('#pagePad'), ks=booksOf();
  $('.pp-books',o).innerHTML=ks.map(b=>`<button class="mtab mt-${({book:'bk0',workbook:'pts',booklet:'bk'})[b]||'ex'} pp-book${b===k?' on':''}" data-b="${b}"><span>${tr(BOOKNAME(b))}</span></button>`).join('');
  $('.pp-books',o).hidden=ks.length<2;
  { const d=SUBJECT&&SUBJECT.rtl?'rtl':'ltr'; $('.pp-books',o).dir=d; $('.pp-pages',o).dir=d; }   // Arabic: the pages run from the RIGHT to the left (Marwa 2026-11-06)
  $('.pp-pages',o).innerHTML=bookPages_(k).map(e=>`<button class="rb pp-pg" data-p="${e.page}" data-b="${k}" aria-label="Page ${e.page}: ${e.lesson.title}"><span>${num(e.page)}</span></button>`).join('');
  $$('.pp-book',o).forEach(b=>b.addEventListener('click',()=>bookList(b.dataset.b)));
  $$('.pp-pg',o).forEach(b=>b.addEventListener('click',()=>bookGo(+b.dataset.p,b.dataset.b)));
}
async function bookGo(n,k){
  const e=bookPages_(k).find(x=>x.page===n); if(!e) return;
  $('#pagePad').hidden=true; SUBJECT=e.subject; if(e.exam) return openExam(e.lesson,e.exam); bookOpen(e.lesson,e.tab,n);
}
// open a lesson at the part that matches a book page (Questions: at the first question from that page)
async function bookOpen(lesson,t,page,_ok){
  if(!_ok&&lockGuard(lesson,()=>bookOpen(lesson,t,page,1))) return;   // js/coins.js: a page of a locked lesson shows the locked popup, never opens
  await openLesson(lesson,1); if($('#lesson').hidden) return; if(page) setLast(lesson.id,page);
  if(isAL()&&(t==='read'||t==='booklet'||t==='quiz')){ await qLoad(); qPick(t==='read'?'lesson':t==='quiz'?'bq':'booklet'); const i=qz.list.findIndex(q=>q.set.page===page); switchTab(t,i<0?0:i); return; }   // English AL: a book / booklet page opens at its first part
  if(BOOKOF(t)!=='book'||t==='quiz'){ const k=BOOKOF(t); await qLoad(); const has=k==='book'||qz.all.some(q=>qSrcOf(q.set)===k); switchTab(has&&['workbook','booklet'].includes(k)?k:'quiz',has?qFirstOnPage(page,k):0);
    if(!has) message('Soon!',`${BOOKNAME(k)} questions are coming soon!`,`<span class="car">${CAR('sad')}</span>`); }
  else if(t!==tab) switchTab(t);
}
// the pages of a lesson on the map road, on its two sides: the Book on one, the Workbook on the other.
// Book: every page from the lesson's first page to the page before the next lesson starts; each opens its own part
// (a page with no part listed opens the part of the next listed page). Workbook: its pages, each opens the Workbook questions.
function bookPages(l,next){
  if(!l.pages) return [];
  const part={}; ['read','words','quiz'].forEach(t=>[].concat(l.pages[t]||[]).forEach(p=>{ if(!part[+p]) part[+p]=t; }));
  const ps=Object.keys(part).map(Number); if(!ps.length) return [];
  const nb=next&&next.pages?['read','words','quiz'].flatMap(t=>[].concat(next.pages[t]||[])).map(Number):[], nx=nb.length?Math.min(...nb):Infinity;
  const from=Math.min(...ps), to=Math.max(Math.max(...ps), nx<Infinity&&nx-from<=12?nx-1:0);
  const out=[]; for(let p=from;p<=to;p++){ const k=ps.filter(x=>x>=p).sort((a,b)=>a-b)[0]??Math.max(...ps); out.push({page:p,tab:part[p]||part[k],known:!!part[p]}); }
  return out;
}
// the legend above the map: one line, a coloured square and the name for each kind of sign (same on every subject)
const KEYCLS={workbook:'pts',booklet:'bk'};
const LEGEND=[['bk0','Book'],['pts','PTS'],['bk','Booklet'],['tl','Tool'],['ex','Test']];
function drawLegend(){
  const g=$('#mapLegend'); if(!g) return;
  g.innerHTML=LEGEND.map(([c,n])=>`<span class="lg lg-${c}"><i></i><b>${tr(n)}</b></span>`).join('');
}

function bookSides(l,next){
  // each page is a little speech-bubble sign (like the "Level 11" sign in Ahmed's picture): the book's name small on top, the page number big,
  // the bubble's tail pointing at the road. Book pages on one side of the road, Workbook pages on the other, spread between this lesson and the next.
  const tile=(name,inner,attrs,low)=>`<span class="jpg"><button class="jpm" ${attrs}>${low?inner+`<small class="jbn">${name}</small>`:`<small>${name}</small>`+inner}</button><i class="jsl"></i></span>`;
  // page sign (Ahmed 2026-12-10): "P. 123" (Arabic "ص ١٢٣") with the book's SHORT name under it in a thin light font: Book / Assessments / Booklet (الكتاب / التقييمات / الكتيب)
  const box=e=>{ const ar=isAr(), name=e.tab==='workbook'?(ar?'التقييمات':'Assessments'):e.tab==='booklet'?(ar?'الكتيب':'Booklet'):(ar?'الكتاب':'Book');
    return tile(name,`<b><em>${ar?'ص':'P.'}</em> ${num(e.page)}</b>`,`data-tab="${e.tab}" data-p="${e.page}" aria-label="${name} page ${e.page}: ${TABNAME[e.tab]}"`,true).replace('class="jpm"',`class="jpm ${KEYCLS[e.tab]||''}"`); };
  const side=(cls,list,extra=[])=>`<div class="jside ${cls}" data-n="${Math.max(1,list.length+extra.length)}"><span class="jpgs">`+list.map(box).join('')+extra.join('')+`</span></div>`;
  const wb=['workbook','booklet'].flatMap(k=>[].concat(l.pages&&l.pages[k]||[]).map(Number).sort((a,b)=>a-b).map(p=>({page:p,tab:k,known:true})));   // PTS / Assessments pages, then Booklet pages
  // exam papers (Tests): red signs on the Workbook side, after its pages (lesson "exams" in subject.json)
  const exs=(l.exams||[]).map(e=>tile(tr(e.label||'Test'),`<b class="jex">${ICON.exam}</b>`,`class="ex" data-ex="${e.id}" aria-label="${e.title||'Exam'}"`,true).replace('<button class="jpm" class="ex"','<button class="jpm ex"'));
  const rvs=(l.revs||[]).map(e=>tile(tr(e.label||'Test'),`<b class="jex">${ICON.exam}</b>`,`data-rev="${e.folder}" data-p="${e.page}" aria-label="${e.label||'Test'}"`,true).replace('class="jpm"','class="jpm ex rv"'));
  const tls=(l.tools||[]).map(e=>tile(tr(e.label||'Tool'),`<b class="jex jtx">${toolLabel(e.id)}</b>`,`data-tool="${e.id}" aria-label="${toolName(e.id)}"`).replace('class="jpm"','class="jpm tl"'));
  // the same in every subject: a side with nothing on it is left out (no "soon" sign)
  const bk=bookPages(l,next), more=[...rvs,...exs,...tls];
  return (bk.length?side('bkp',bk):'')+(wb.length||more.length?side('wb',wb,more):'');
}

// the book button next to Home on the map and lesson screens
$$('#map .navbtns, #lesson .navbtns').forEach(nb=>{
  const b=el('button','rb bookbtn',ICON.book); b.setAttribute('aria-label','Book page'); b.addEventListener('click',()=>bookPad());
  const after=$('[data-go="map"]',nb)||$('[data-go="subjects"]',nb); after.after(b);
});
;
/* ===== js/custom-test.js ===== */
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
  lessons:'الدروس', help:'اختار الوحدات أو الدروس اللي عايز تراجعها', unit:'الوحدة', start:'ابدأ', pickL:'اختار درسًا', whole:'المنهج كامل', kindsHelp:'الأنواع بتظهر حسب الدروس اللي اخترتها فوق. النوع الباهت مش موجود فيها.', noKind:'النوع ده مش موجود في الدروس اللي اخترتها. اضغط «المنهج كامل» أو اختار دروسًا فيها منه.', lesson1:'درس', lessons3:'دروس', test:'اختبار',
  noqT:'ما فيش أسئلة', noq:'مفيش أسئلة من الأنواع دي في الدروس اللي اخترتها. جرّب دروسًا أو أنواعًا تانية.', fail:'مقدرناش نجهّز الاختبار. اتأكد من الإنترنت وحاول تاني.', back:'رجوع', great:'ممتاز!', oops:'أوبس!' };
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
  qz.busy=false; honk(); setTimeout(()=>{ if(LESSON&&LESSON.virtual) message(ctT('great'),`أنهيت ${ctN(CTX.n_run)} من الأسئلة! اضغط زر الاختبار في الخريطة عشان تبدأ اختبار جديد.`,`<span class="car">${CAR('happy')}</span>`); },450);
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
;
/* ===== js/exam-art.js ===== */
/* EXAM PAPER ART — the little drawings printed on the exam papers (stars, apples, birds, ten-frames ...), drawn as SVG so they stay sharp and clean.
   An exam question uses one by name: "art":"apples:6" (name:param,param). Another file (.svg/.png/.jpg/.webp, path relative to the exam.json) works too.
   To add a drawing: XA.name=(a,b)=>svg string. Helpers: xg (a grid of n things), the draw functions below take a centre (cx,cy) and a size. */
const XA={};
const XS=(w,h,body)=>`<svg class="xart" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
// n things in rows of `cols`, each cell cw x ch, the last row left-aligned
function xg(n,cols,cw,ch,draw,pad=8){ cols=Math.min(cols,n)||1; const rows=Math.ceil(n/cols); let b='';
  for(let i=0;i<n;i++) b+=draw((i%cols+.5)*cw+pad,(Math.floor(i/cols)+.5)*ch+pad,Math.min(cw,ch)*.46,i);
  return XS(cols*cw+pad*2,rows*ch+pad*2,b); }
const xStar=(cx,cy,r,fill='#D9566B',line='#A02E48')=>{ const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, k=i%2?r*.5:r; p.push((cx+k*Math.cos(a)).toFixed(1)+','+(cy+k*Math.sin(a)).toFixed(1)); }
  return `<polygon points="${p.join(' ')}" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`; };
const xApple=(cx,cy,r)=>`<path d="M${cx},${cy-r*.7}C${cx+r*1.2},${cy-r*1.2} ${cx+r*1.4},${cy+r*.5} ${cx+r*.55},${cy+r*.95}C${cx+r*.25},${cy+r*1.1} ${cx-r*.25},${cy+r*1.1} ${cx-r*.55},${cy+r*.95}C${cx-r*1.4},${cy+r*.5} ${cx-r*1.2},${cy-r*1.2} ${cx},${cy-r*.7}Z" fill="#E2362E" stroke="#9E1B1B" stroke-width="2"/>`+
  `<path d="M${cx},${cy-r*.7}q${r*.05},${-r*.35} ${r*.2},${-r*.55}" stroke="#6B3A1A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${cx+r*.12},${cy-r*.9}q${r*.5},${-r*.4} ${r*.85},${-r*.05}q${-r*.4},${r*.45} ${-r*.85},${r*.05}z" fill="#58B947" stroke="#2F7D2A" stroke-width="1.5"/>`+
  `<ellipse cx="${cx-r*.5}" cy="${cy-r*.15}" rx="${r*.16}" ry="${r*.3}" fill="#fff" opacity=".4"/>`;
const xBird=(cx,cy,r)=>`<g stroke="#2F6FA8" stroke-width="2" stroke-linejoin="round"><path d="M${cx-r*.9},${cy+r*.1}l${-r*.5},${-r*.35}l${r*.1},${r*.7}z" fill="#5BA3DD"/><ellipse cx="${cx}" cy="${cy+r*.1}" rx="${r*.95}" ry="${r*.7}" fill="#6DB3EA"/><circle cx="${cx+r*.55}" cy="${cy-r*.45}" r="${r*.45}" fill="#6DB3EA"/><path d="M${cx+r*.95},${cy-r*.5}l${r*.45},${r*.12}l${-r*.45},${r*.2}z" fill="#F4A62A" stroke="#B87312"/><path d="M${cx-r*.45},${cy+r*.05}q${r*.5},${-r*.3} ${r*.75},${r*.35}q${-r*.4},${r*.3} ${-r*.75},${-r*.35}z" fill="#3F86C4"/></g><circle cx="${cx+r*.66}" cy="${cy-r*.52}" r="${r*.1}" fill="#233"/><path d="M${cx-r*.2},${cy+r*.75}v${r*.35}m${r*.35},${-r*.35}v${r*.35}" stroke="#B87312" stroke-width="2.5" stroke-linecap="round"/>`;
const xCar=(cx,cy,r,body='#7DBD6B',line='#3F7D33')=>{ const w=r*2.1, x=cx-w/2, y=cy-r*.1;
  return `<g stroke="${line}" stroke-width="2" stroke-linejoin="round"><path d="M${x+w*.2},${y}l${w*.12},${-r*.5}h${w*.36}l${w*.14},${r*.5}z" fill="${body}"/><rect x="${x}" y="${y}" width="${w}" height="${r*.7}" rx="${r*.2}" fill="${body}"/><path d="M${x+w*.27},${y-r*.05}l${w*.08},${-r*.38}h${w*.14}v${r*.38}zM${x+w*.54},${y-r*.05}v${-r*.38}h${w*.12}l${w*.09},${r*.38}z" fill="#D8EEF8"/><circle cx="${x+w*.25}" cy="${y+r*.72}" r="${r*.26}" fill="#334" stroke="#223"/><circle cx="${x+w*.75}" cy="${y+r*.72}" r="${r*.26}" fill="#334" stroke="#223"/></g>`; };
const xPencil=(cx,cy,h,body='#F6C94D')=>{ const w=h*.2; return `<g stroke="#9A5A12" stroke-width="1.6" stroke-linejoin="round"><rect x="${cx-w/2}" y="${cy-h/2+h*.12}" width="${w}" height="${h*.62}" fill="${body}"/><path d="M${cx-w/2},${cy-h/2+h*.12}l${w/2},${-h*.12}l${w/2},${h*.12}z" fill="#F5D7B0"/><path d="M${cx-w*.18},${cy-h/2+h*.02}h${w*.36}l${-w*.18},${-h*.02}z" fill="#444"/><rect x="${cx-w/2}" y="${cy+h/2-h*.26}" width="${w}" height="${h*.1}" fill="#C8CBD2"/><rect x="${cx-w/2}" y="${cy+h/2-h*.16}" width="${w}" height="${h*.16}" rx="${w*.2}" fill="#EE7F96"/></g>`; };
const xFish=(cx,cy,r,body='#F4B63A')=>`<g stroke="#B4741A" stroke-width="2" stroke-linejoin="round"><path d="M${cx+r*.7},${cy}l${r*.75},${-r*.5}v${r}z" fill="#E9962B"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*.62}" fill="${body}"/><path d="M${cx-r*.1},${cy-r*.6}q${r*.3},${-r*.4} ${r*.6},${-r*.05}" fill="#E9962B"/></g><circle cx="${cx-r*.45}" cy="${cy-r*.12}" r="${r*.13}" fill="#fff" stroke="#233"/><circle cx="${cx-r*.47}" cy="${cy-r*.12}" r="${r*.06}" fill="#233"/><path d="M${cx+r*.1},${cy-r*.3}v${r*.6}" stroke="#B4741A" stroke-width="2" opacity=".5"/>`;
const xDolphin=(cx,cy,r)=>`<g transform="rotate(-10 ${cx} ${cy})" stroke="#2F6FA8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M${cx-r*1.05},${cy}l${-r*.5},${-r*.5}q${r*.3},${r*.5} ${r*.25},${r*.5}q${r*.05},${r*.05} ${-r*.25},${r*.5}q${r*.2},${-r*.5} ${r*.5},${-r*.5}z" fill="#4A93D1"/><path d="M${cx-r*.1},${cy-r*.45}l${r*.15},${-r*.6}l${r*.4},${r*.5}z" fill="#4A93D1"/><ellipse cx="${cx}" cy="${cy}" rx="${r*1.1}" ry="${r*.5}" fill="#6DB3EA"/><ellipse cx="${cx+r*1.2}" cy="${cy+r*.1}" rx="${r*.38}" ry="${r*.15}" fill="#6DB3EA"/><path d="M${cx-r*.6},${cy+r*.2}q${r*.9},${r*.35} ${r*1.7},${-r*.05}" fill="none" stroke="#CFE8F8" stroke-width="3"/></g><circle cx="${cx+r*.7}" cy="${cy-r*.12}" r="${r*.09}" fill="#233"/>`;
const xSmileStar=(cx,cy,r)=>xStar(cx,cy,r,'#FFC83A','#C98A00')+`<circle cx="${cx-r*.25}" cy="${cy-r*.05}" r="${r*.07}" fill="#533"/><circle cx="${cx+r*.25}" cy="${cy-r*.05}" r="${r*.07}" fill="#533"/><path d="M${cx-r*.2},${cy+r*.2}q${r*.2},${r*.2} ${r*.4},0" stroke="#533" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const xButterfly=(cx,cy,r)=>`<g stroke="#B8527A" stroke-width="2" stroke-linejoin="round"><path d="M${cx},${cy}q${-r*1.2},${-r*1.1} ${-r*1.1},${-r*.1}q${r*.1},${r*.6} ${r*1.1},${r*.1}z" fill="#F7A8C4"/><path d="M${cx},${cy}q${r*1.2},${-r*1.1} ${r*1.1},${-r*.1}q${-r*.1},${r*.6} ${-r*1.1},${r*.1}z" fill="#F7A8C4"/><path d="M${cx},${cy}q${-r*.9},${r*.2} ${-r*.8},${r*.8}q${r*.6},${r*.1} ${r*.8},${-r*.8}z" fill="#F4C26B"/><path d="M${cx},${cy}q${r*.9},${r*.2} ${r*.8},${r*.8}q${-r*.6},${r*.1} ${-r*.8},${-r*.8}z" fill="#F4C26B"/><rect x="${cx-r*.07}" y="${cy-r*.45}" width="${r*.14}" height="${r*.95}" rx="${r*.07}" fill="#7A3E12"/></g>`;
const xIce=(cx,cy,r)=>`<g stroke="#A5632A" stroke-width="2" stroke-linejoin="round"><path d="M${cx-r*.5},${cy-r*.1}L${cx},${cy+r*1.25}L${cx+r*.5},${cy-r*.1}z" fill="#F0C27A"/><circle cx="${cx}" cy="${cy-r*.45}" r="${r*.62}" fill="#F2A0BE" stroke="#C0587F"/><path d="M${cx-r*.62},${cy-r*.1}q${r*.62},${r*.35} ${r*1.24},0" fill="none" stroke="#C0587F"/></g>`;
const xDot=(cx,cy,r,fill='#E2362E',line='#8F1D1D')=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${line}" stroke-width="2"/>`;
const xCases={pink:['#F0A2C0','#C5527E'],blue:['#8FC6EE','#3F86C4'],purple:['#C3A0E6','#7C54AE'],yellow:['#F8DF8E','#C99A1E']}, xPens=['#D43A44','#3F86C4','#58B947','#3F86C4','#9BCB4A','#F6C94D','#EE8A4B'];
function xCase(n,key){ const [c,l]=xCases[key]||xCases.pink; let b=''; const w=96, gap=Math.min(15,(w-8)/n);
  for(let i=0;i<n;i++){ const x=48-(n-1)*gap/2+i*gap; b+=`<g stroke="#334" stroke-width="1.4" stroke-linejoin="round"><rect x="${x-5}" y="${8}" width="10" height="${40}" rx="2" fill="${xPens[i%xPens.length]}"/><path d="M${x-5},8l5,-8l5,8z" fill="#F5D7B0"/></g>`; }
  b+=`<rect x="4" y="38" width="${w}" height="46" rx="14" fill="${c}" stroke="${l}" stroke-width="3"/><path d="M52 66c-8-9-3-15 0-9c3-6 8 0 0 9z" fill="#fff" stroke="${l}" stroke-width="2"/>`; return XS(104,92,b); }
function xBowl(n,key){ const col={orange:['#F0B253','#B87A1E'],blue:['#7FB2DE','#3F78A8'],purple:['#B391D8','#6F4C9E']}[key]||['#F0B253','#B87A1E'];
  const at=[[34,34],[62,32],[48,22],[76,38],[20,38],[48,40]].slice(0,n); let b=''; at.forEach(p=>b+=xApple(p[0],p[1],13));
  return XS(100,70,`<path d="M6 40h88c0 22-18 28-44 28S6 62 6 40z" fill="${col[0]}" stroke="${col[1]}" stroke-width="3"/>`.replace('<path','<path')+b.replace(/$/,'')+`<path d="M4 40q46 14 92 0" stroke="${col[1]}" stroke-width="3" fill="none"/>`); }

// ---- named drawings ----
XA.stars=(n=10)=>{ const at=[[28,16],[52,16],[82,26],[14,38],[38,42],[58,44],[88,54],[14,64],[36,72],[64,70],[75,40],[50,60]].slice(0,n); return XS(100,86,at.map(p=>xStar(p[0]+4,p[1]+4,11)).join('')); };
XA.apples=(n=6,cols=3)=>xg(n,+cols,40,40,(x,y,r)=>xApple(x,y,r*.72));
XA.cars=(n=8,cols=3)=>xg(n,+cols,50,34,(x,y,r)=>xCar(x,y,r*.95));
XA.birds=(n=3,cols=3)=>xg(n,+cols,40,38,(x,y,r)=>xBird(x,y,r*.72));
XA.fish=(n=6,cols=6)=>xg(n,+cols,46,34,(x,y,r)=>xFish(x,y,r*.72));
XA.dolphins=(n=4,cols=4)=>xg(n,+cols,56,34,(x,y,r)=>xDolphin(x,y,r*.7));
XA.smilestars=(n=7,cols=7)=>xg(n,+cols,40,38,(x,y,r)=>xSmileStar(x,y,r*.95));
XA.butterflies=(n=7,cols=4)=>xg(n,+cols,40,38,(x,y,r)=>xButterfly(x,y,r*.8));
XA.icecreams=(n=4,cols=4)=>xg(n,+cols,36,58,(x,y,r)=>xIce(x,y-6,r*.95));
XA.pencils=(n=9)=>XS(n*17+14,64,`<rect x="3" y="3" width="${n*17+8}" height="58" rx="8" fill="#FFFDF4" stroke="#78A8CF" stroke-width="2.5"/>`+Array.from({length:n},(_,i)=>xPencil(17*i+16,32,48)).join(''));
XA.pencilcase=(n=7,key='pink')=>xCase(+n,key);
XA.bowl=(n=3,key='orange')=>xBowl(+n,key);
XA.branch=()=>XS(110,64,`<path d="M4 38C28 24 62 28 98 22l8 8-4 14C66 48 34 50 8 48z" fill="#9A5B3A" stroke="#5A3418" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="102" cy="34" rx="4" ry="9" fill="#C98C62"/>`+[[28,16,-30],[24,52,40],[84,12,-50],[80,56,30]].map(p=>`<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})"><path d="M0 0q9-14 20 0q-9 14-20 0z" fill="#79C84A" stroke="#3F7D2A" stroke-width="1.8"/></g>`).join(''));
XA.hand=(n=3)=>{ const fx=[[46,6,-12],[58,2,0],[70,6,12],[80,22,28],[32,24,-34]]; let f=''; for(let i=0;i<n;i++){ const p=fx[i]; f+=`<rect x="${p[0]-6}" y="${p[1]}" width="12" height="38" rx="6" fill="#F4C7A6" stroke="#B2634A" stroke-width="2" transform="rotate(${p[2]} ${p[0]} ${p[1]+38})"/>`; }
  return XS(110,100,f+`<path d="M34 50q4-8 12-6h34q10 0 12 10l-2 24q-2 14-18 18H52q-16-4-18-20z" fill="#F4C7A6" stroke="#B2634A" stroke-width="2.4"/><path d="M42 60q10-4 16 4M60 60q10-4 16 4" stroke="#B2634A" stroke-width="2" fill="none"/><path d="M12 30l10 6M98 30l-10 6M8 50h12M100 50H90" stroke="#F1C45A" stroke-width="5" stroke-linecap="round"/>`); };
XA.fishbowl=()=>XS(120,100,`<ellipse cx="60" cy="56" rx="48" ry="38" fill="#DCEFFB" fill-opacity=".7" stroke="#6AA8D8" stroke-width="4"/><ellipse cx="60" cy="20" rx="26" ry="7" fill="#fff" fill-opacity=".6" stroke="#6AA8D8" stroke-width="4"/><path d="M26 40q4-12 14-16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/><rect x="40" y="90" width="40" height="6" rx="3" fill="#8FC0E8" stroke="#6AA8D8" stroke-width="2"/><circle cx="104" cy="12" r="5" fill="none" stroke="#6AA8D8" stroke-width="2"/><circle cx="112" cy="26" r="3.5" fill="none" stroke="#6AA8D8" stroke-width="2"/>`);
XA.cars2=()=>XS(120,72,xCar(38,28,26,'#F4C94A','#B98A12')+xCar(78,50,26,'#7FB9E2','#3F7BA8'));
XA.tenframe=(n=6)=>{ let b=`<rect x="3" y="3" width="124" height="52" rx="6" fill="#FFFDF4" stroke="#6AA8D8" stroke-width="2.5"/><path d="M31 3v52M57 3v52M83 3v52M109 3v52M3 29h124" stroke="#9CC4E4" stroke-width="2"/>`;
  for(let i=0;i<n;i++) b+=xDot(16+(i%5)*26,16+Math.floor(i/5)*26,8.5); return XS(130,58,b); };
XA.dotrow=(k=3,tot=5)=>{ let b=`<rect x="3" y="3" width="${tot*28+10}" height="34" rx="8" fill="#FFFDF4" stroke="#6AA8D8" stroke-width="2.5"/>`; for(let i=0;i<tot;i++) b+=i<k?xDot(20+i*28,20,9):`<circle cx="${20+i*28}" cy="20" r="9" fill="#fff" stroke="#8A97A3" stroke-width="2"/>`; return XS(tot*28+16,40,b); };
XA.circles=(k=4,tot=5)=>{ let b=`<rect x="3" y="3" width="${tot*28+10}" height="34" rx="8" fill="#FFFDF4" stroke="#6AA8D8" stroke-width="2.5"/>`; for(let i=0;i<tot;i++) b+=i<k?xDot(20+i*28,20,10,'#6F8FC4','#3D5A94'):`<circle cx="${20+i*28}" cy="20" r="10" fill="#fff" stroke="#8A97A3" stroke-width="2"/>`; return XS(tot*28+16,40,b); };
XA.dots=(n=6,cols=5)=>xg(n,+cols,26,26,(x,y)=>xDot(x,y,9,'#2F8BD9','#1C5C9E'),6);
XA.bond=(t='',l='',r='')=>{ const bx=(x,y,v,c='#FFFFFF')=>`<rect x="${x}" y="${y}" width="30" height="26" rx="6" fill="${c}" stroke="#7AB3DC" stroke-width="2.5"/><text x="${x+15}" y="${y+19}" text-anchor="middle" font-family="Baloo Bhaijaan 2,Arial" font-weight="800" font-size="17" fill="#243F5C">${v}</text>`;
  return XS(110,76,`<path d="M55 28L25 48M55 28L85 48" stroke="#7AB3DC" stroke-width="2.5" fill="none"/>`+bx(40,3,t==='?'?'':t,t==='?'?'#FFE8C2':'#fff')+bx(8,46,l)+bx(72,46,r)); };
XA.books=()=>XS(110,84,`<rect x="14" y="52" width="86" height="22" rx="4" fill="#79C84A" stroke="#3F7D2A" stroke-width="2.5"/><rect x="8" y="30" width="86" height="22" rx="4" fill="#5CA6E0" stroke="#2F6FA8" stroke-width="2.5"/><rect x="16" y="10" width="86" height="22" rx="4" fill="#E87AA8" stroke="#A8386A" stroke-width="2.5"/><path d="M24 62h66M18 40h66M26 20h66" stroke="#fff" stroke-width="3" opacity=".6"/>${xStar(56,6,9,'#FFC83A','#C98A00')}`);
XA.pencilcup=()=>XS(90,100,`${xPencil(30,26,52,'#5CA6E0')}${xPencil(48,20,60,'#79C84A')}${xPencil(66,26,52,'#E87AA8')}<path d="M18 46h54l-6 44H24z" fill="#F8DF8E" stroke="#C99A1E" stroke-width="3" stroke-linejoin="round"/><path d="M45 74c-9-9-4-14 0-9c4-5 9 0 0 9z" fill="#EE7F96" stroke="#A8386A" stroke-width="1.5"/>`);
XA.cloudnum=(n=1)=>XS(80,52,`<path d="M16 40q-12 0-12-11t13-11q2-12 17-12 11 0 15 8 14-3 20 7 10 2 8 14t-12 5z" fill="#CFE6F8" stroke="#6AA8D8" stroke-width="3" stroke-linejoin="round"/><text x="40" y="33" text-anchor="middle" font-family="Baloo Bhaijaan 2,Arial" font-weight="800" font-size="22" fill="#2F6FA8">${n}</text>`);
XA.pencilicon=()=>XS(40,40,`<g transform="rotate(45 20 20)"><rect x="14" y="2" width="12" height="28" fill="#F6C94D" stroke="#9A5A12" stroke-width="2"/><path d="M14 30l6 9 6-9z" fill="#F5D7B0" stroke="#9A5A12" stroke-width="2" stroke-linejoin="round"/><path d="M18 36l2 3 2-3z" fill="#444"/><rect x="14" y="2" width="12" height="6" fill="#EE7F96" stroke="#9A5A12" stroke-width="2"/></g>`);
XA.bicycle=()=>XS(120,80,`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="56" r="20" stroke="#2F3A4A" stroke-width="5"/><circle cx="94" cy="56" r="20" stroke="#2F3A4A" stroke-width="5"/><circle cx="28" cy="56" r="3" fill="#2F3A4A"/><circle cx="94" cy="56" r="3" fill="#2F3A4A"/><path d="M28 56L50 28H80L94 56M50 28L62 56H28M62 56L80 28" stroke="#E2362E" stroke-width="5"/><path d="M44 22h14M82 28l-4-14h12" stroke="#2F3A4A" stroke-width="5"/><rect x="82" y="2" width="16" height="12" rx="3" fill="#F4C94A" stroke="#B98A12" stroke-width="2"/></g>`);
XA.coins=()=>XS(120,64,[[34,'#E7B83A','١'],[84,'#F0CB5A','١']].map(c=>`<circle cx="${c[0]}" cy="32" r="26" fill="${c[1]}" stroke="#A9781B" stroke-width="3"/><circle cx="${c[0]}" cy="32" r="19" fill="none" stroke="#C99A2B" stroke-width="2"/><text x="${c[0]}" y="41" text-anchor="middle" font-family="Baloo Bhaijaan 2,Arial" font-weight="800" font-size="26" fill="#8A5E12">${c[2]}</text>`).join(''));
XA.mountain=()=>XS(130,84,`<rect x="2" y="2" width="126" height="80" rx="8" fill="#BFE3F6"/><circle cx="104" cy="22" r="10" fill="#FFD84A"/><path d="M2 82L44 22L66 50L84 30L128 82Z" fill="#6E8FA8" stroke="#46647C" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 22L34 38L42 34L48 42L54 34L60 40Z" fill="#fff" stroke="#46647C" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 82L28 58L58 82Z" fill="#79C84A" stroke="#3F7D2A" stroke-width="2" stroke-linejoin="round"/>`);
XA.story=(n=1)=>{ const sky='<ellipse cx="50" cy="50" rx="46" ry="46" fill="#CDEBFA" stroke="#8DBFE0" stroke-width="3"/><path d="M6 66Q50 52 94 66A46 46 0 0 1 6 66Z" fill="#B07A4A"/>', leaf=(x,y,r,s=1)=>`<path d="M${x},${y}q${14*s},${-18*s} ${30*s},${-4*s}q${-12*s},${18*s} ${-30*s},${4*s}z" transform="rotate(${r} ${x} ${y})" fill="#6CC04A" stroke="#357A2A" stroke-width="2"/>`;
  const b=[`<path d="M50 62q-8-8-4-16q8 0 8 10z" fill="#79C84A" stroke="#357A2A" stroke-width="2"/><path d="M44 70q6 10 12 0q-2-14-6-18q-4 6-6 18z" fill="#6FA8DC" stroke="#3F78A8" stroke-width="2"/>`,
   `<path d="M50 66V46" stroke="#357A2A" stroke-width="4" stroke-linecap="round"/>${leaf(50,48,-35,.8)}${leaf(50,48,-145,.8)}`,
   `<path d="M50 66V30" stroke="#357A2A" stroke-width="5" stroke-linecap="round"/>${leaf(50,58,-30)}${leaf(50,58,-150)}${leaf(50,42,-40,.9)}${leaf(50,42,-140,.9)}${leaf(50,30,-80,.7)}`,
   `<path d="M44 68V40h12v28z" fill="#8A5A34" stroke="#5A3418" stroke-width="2.5"/><circle cx="50" cy="30" r="20" fill="#5CB83F" stroke="#357A2A" stroke-width="2.5"/><circle cx="36" cy="38" r="12" fill="#6CC04A" stroke="#357A2A" stroke-width="2.5"/><circle cx="64" cy="38" r="12" fill="#6CC04A" stroke="#357A2A" stroke-width="2.5"/><circle cx="46" cy="26" r="3" fill="#E2362E"/><circle cx="58" cy="34" r="3" fill="#E2362E"/>`];
  return XS(100,100,sky+b[n-1]); };
function xArt(spec,base){ if(!spec) return ''; if(/^data:image\//.test(spec)) return `<img class="xart" src="${spec}" alt="">`; if(/\.(svg|png|jpe?g|webp)$/i.test(spec)) return `<img class="xart" src="${new URL(spec,base)}" alt="">`;   // a count picture (library id#n) arrives from get() as a data: url
  const [n,p]=String(spec).split(':'), f=XA[n]; return f?f(...(p?p.split(',').map(v=>/^-?\d+(\.\d+)?$/.test(v)?+v:v):[])):''; }
;
/* ===== js/exam.js ===== */
/* EXAM PAPERS — the school's "Models / تقييمات" sheets, solved on the screen.
   An exam looks like the paper (one or more sheets one after another, same design), NOT like a game: the child types, ticks, circles, underlines,
   matches or colours exactly as the question says. Every answer is checked at once: right = a small celebration, wrong = a warning (no grade at the end).
   Each question's header line has a listen icon (reads only that question) and a help icon (shows the answer faintly for a moment).
   Landscape screens: the sheet is wide and scrolls up/down. Portrait: each sheet is fitted to the screen whole.
   The papers are DATA (data/<subject>/exams/<name>/exam.json), see docs/EXAMS.md: a new exam needs no code.
   The red marker on the map: a lesson in subject.json gets "exams":[{"id":"models","title":"Models","file":"data/math/exams/models/exam.json"}].
   Drawings come from js/exam-art.js. Question audio: "audio" path on a question (recording) else the device voice reads the text (English only; Arabic never). */
const X={base:location.href,qs:[],pages:[],run:0,links:[]};
const xNoTts=()=>isAr()||(X.d&&X.d.lang==='de');   // no phone voice: Arabic never, German (paper "lang":"de") only its own Conrad clips
const xNorm=s=>String(s==null?'':s).replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(new RegExp('['+AR_MARKS+'\\u0640]','g'),'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ');

// ---------- open / build ----------
async function openExam(lesson,ex,_ok){
  if(!_ok&&lockGuard(lesson,()=>openExam(lesson,ex,1))) return;   // js/coins.js
  stopAll(); vStop(); busy(true);
  let d; try{ X.base=new URL(ex.file||'',location.href).href; d=ex.data||await get(ex.file); if(ex.only&&!ex.data) d={...d,pages:(d.pages||[]).filter((_,i)=>ex.only.includes(i))}; }catch(e){ busy(false); message('Oops!','This paper did not load. Check the internet and try again.'); return; }
  await vpLoad(isAr()||d.lang==='de'?null:d.packs||(d.virtual?null:new URL('.',X.base).href));   // a custom test (d.virtual, js/custom-test.js) has no voice pack: its recorded clips are on each question
  X.d=d; X.lesson=lesson; X.title=ex.title||d.title||'Exam'; X.qs=[]; X.pages=[]; X.links=[]; X.run++;
  const root=$('#xPages'); root.innerHTML='';
  (d.pages||[]).forEach((pg,i)=>root.append(xPage(pg,i,d)));
  $('#xTitle').textContent=X.title; $('#xSub').textContent=SUBJECT.name;
  // one button per assessment, ONE assessment on screen at a time: pages that share a "group" (the assessment number) stack under its button; no group = a page is its own assessment
  // button text is short: the number if the assessment is numbered ("Model 2" -> 2, "تقييم نهائي ٣" -> ٣), else its name; "tab" on the page overrides
  X.groups=[]; (d.pages||[]).forEach((p,i)=>{ const g=p.group!=null?String(p.group):'p'+i, k=X.groups.find(x=>x.g===g); if(k) k.pages.push(i); else X.groups.push({g,label:xTabLabel(p),pages:[i]}); });
  X.stack=(X.groups.length>1||(!!d.pack&&(d.pages||[]).length>1))&&(!!d.pack||/\/data\/math(-ar)?\/exams\/wk-/.test(X.base));   // d.pack = a custom test (js/custom-test.js): one page per question in the data, packed onto sheets by what fits   // Math / الرياضيات weekly assessments with several models (A, B, C): the models follow each other on the page, no buttons (Ahmed 2026-11-16)
  $('#xChips').innerHTML=X.groups.length>1&&!X.stack?X.groups.map((g,i)=>`<button class="pill cream xchip" data-i="${i}">${g.label}</button>`).join(''):'';
  $$('.xchip').forEach(b=>b.onclick=()=>xShow(+b.dataset.i));
  $$('img',root).forEach(i=>{ if(!i.complete) i.addEventListener('load',()=>{ clearTimeout(xFit.t2); xFit.t2=setTimeout(xFit,60); },{once:true}); });
  X.cur=0; xShow(0,true); show('exam'); busy(false); xFit(); $('#xScroll').scrollTop=0; if(X.stack) xPackWhenReady(X.run);
  X.qs.forEach(q=>q.el.classList.toggle('done',q.atoms.every(a=>a.solved)));
}
function xPage(pg,pi,d){
  const p=el('article','xpage'); p.dataset.i=pi; X.pages.push(p); if(pg.fs) p.style.setProperty('--fs',pg.fs); if(pg.style) p.classList.add(...pg.style.split(' '));
  // no school header on any paper (Marwa 2026-11-05): the paper starts at the test / model name; "head" in the data is not shown
  if(pg.title) p.append(el('h2','xmodel',`<b>${pg.title}</b>`));
  const flow=el('div','xflow'); p.append(flow);
  let sec=null;
  (pg.blocks||[]).forEach(b=>{
    if(b.t==='section'){ flow.append(el('h3','xsec',`<span>${b.text}</span>`)); }
    else if(b.t==='art'){ const f=el('div','xfloat '+(b.float||'right')+(b.frame?' frame':'')); f.style.width=(b.w||14)+'em'; if(b.clear) f.style.clear='both'; f.innerHTML=xArt(b.art,X.base); flow.append(f); }
    else if(b.t==='q') flow.append(xQuestion(b,pi));
    else if(b.t==='clr') flow.append(el('div','xclr')); // clears the floated picture before the next question
  });
  p.append(el('footer','xfoot'));   // no wave, no page number, no book / school / subject text on any paper (Ahmed 2026-12-21)
  return p;
}

// ---------- feedback ----------
function xYay(t){   // a small celebration on the right answer
  chime(Math.floor(Math.random()*4)); if(!anim||!t) return;
  const r=t.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(let i=0;i<6;i++){ const s=el('div','spark',STAR(true)); s.style.width=s.style.height='1.4rem'; document.body.append(s); const a=Math.PI*2*i/6, d=36+Math.random()*30;
    G.set(s,{left:cx,top:cy,xPercent:-50,yPercent:-50,scale:.2}); G.to(s,{x:Math.cos(a)*d,y:Math.sin(a)*d,scale:.55+Math.random()*.3,rotation:Math.random()*300,duration:.55,ease:'power2.out'}); G.to(s,{opacity:0,duration:.3,delay:.4,onComplete:()=>s.remove()}); }
}
function xWarn(t){   // a warning on the wrong answer: low buzz, a shake and a small red triangle
  tone(170,'square',.06,.2); if(!t) return; if(anim) G.fromTo(t,{x:-6},{x:0,duration:.5,ease:'elastic.out(1.5,.25)'});
  const w=el('span','xwarn','<svg viewBox="0 0 24 24"><path d="M12 3L2 21h20z" fill="#E0412C" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 10v5m0 3v.1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>');
  const host=t.closest('.xbl,.xo,.xit')||t; host.classList.add('bad'); host.append(w); setTimeout(()=>{ w.remove(); host.classList.remove('bad'); },850);
}
function xAtomDone(Q,a){ a.solved=true; if(Q.atoms.every(x=>x.solved)){ Q.el.classList.add('done'); xFinishCheck(); } }
function xFinishCheck(){ if(X.qs.every(q=>q.atoms.every(a=>a.solved))){ celebrate($('#xTitle')); setTimeout(()=>message(tr('Great!'),'You finished the whole paper!',`<span class="car">${CAR('happy')}</span>`),900); } }

// ---------- a question ----------
function xQuestion(b,pi){
  const Q={el:el('section','xq'),atoms:[],say:b.say,audio:b.audio}; X.qs.push(Q);
  if(b.n!=null) Q.el.append(el('b','xn',String(b.n)));
  const body=el('div','xbody'); Q.el.append(body);
  const t=el('div','xqt'); Q.raw=b.text||''; xInline(Q.raw,Q,t);
  const tools=el('span','xtools',`<button class="xtool xlisten" aria-label="Listen to the question">${SAY_LN}</button><button class="xtool xhelp" aria-label="Help">${ICON.hint}</button>`);
  const lastw=el('span','xlast'), ln=t.lastChild;   // the last word stays together with the icons (they never wrap alone)
  if(ln&&ln.nodeType===3){ const i=ln.data.search(/\S+\s*$/); if(i>0){ lastw.append(document.createTextNode(ln.data.slice(i))); ln.data=ln.data.slice(0,i); } else{ lastw.append(ln); } }
  else if(ln) lastw.append(ln);
  lastw.append(tools); t.append(lastw); body.append(t);
  $('.xlisten',tools).onclick=()=>xSay(Q); $('.xhelp',tools).onclick=()=>xHelp(Q);
  (b.body||[]).forEach(a=>body.append(xAtom(a,Q)));
  return Q.el;
}
// the question as it is spoken: each blank is the sign ⌷ (the voice pack says it like a question waiting for the answer; never the word "blank")
const xSpoken=raw=>String(raw).replace(/\{\{.*?\}\}/g,' ').replace(/\[\[.*?\]\]/g,' ⌷ ').replace(/\.{3,}|_{3,}|…+/g,' ⌷ ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim().toLowerCase();
async function xSay(Q){
  vStop(); stopAll(); const run=++X.run;
  const say=Q.say||xSpoken(Q.raw);
  if(Q.audio){ try{ await playFile(new URL(Q.audio,X.base).href); return; }catch(e){ if(xNoTts()) return; } }
  if(xNoTts()) return;   // German papers (exam.json "lang":"de"): only the Conrad clips, never the phone's English voice
  if(run===X.run) await tts(vpClip(say)?say:say.replace(/⌷/g,', '),isAr()?'ar':'en',.8);   // vocab.js plays it from the paper's voice pack (voice.mp3); only a text missing there falls to the device voice
}
function xHelp(Q){
  const undo=Q.atoms.filter(a=>!a.solved&&a.help).map(a=>a.help()); setTimeout(()=>undo.forEach(u=>u&&u()),2600);
}

// ---------- atoms ----------
function xAtom(a,Q){
  if(typeof a==='string') a={t:'text',text:a};
  const f={text:xTextAtom,mcq:xMcq,link:xLink,fill:xFill,bond:xBond,art:xArtAtom,pins:xPins,row:xRow,col:xRow,say:xSayAtom,order:xOrder,clock:xClock}[a.t]; const e=f?f(a,Q):el('div');
  if(a.cls) e.classList.add(...a.cls.split(' ')); if(a.float) e.classList.add('xfl-'+a.float); return e;
}
const xIsAna=t=>typeof t==='string'&&/\[\[[^\]]*:box[^\]]*\]\]\s*[+\/]\s*\[\[[^\]]*:box/.test(t);   // a word broken into its letters/syllables (boxes joined by + or /): ONE line, every box beside the others (Ahmed 2026-12-21)
function xTextAtom(a,Q){ const d=el('div','xtext '+(a.style||'')+(xIsAna(a.text)?' xana':'')); xInline(a.text,Q,d);
  if(a.listen){ const b=el('button','xwl',SAY_LN); b.setAttribute('aria-label','Listen'); b.onclick=async()=>{ vStop(); stopAll(); if(a.laudio){ try{ await playFile(new URL(a.laudio,X.base).href); }catch(e){} return; } if(xNoTts()) return; await tts(a.listen,'en',.8); }; d.append(b); }   // a small speaker that reads the whole word (the blanks hide its spelling)
  return d; }
// reorder: tap the words one after another to build the sentence; tap a placed word to take it back. {t:"order",words:[..],answer:"Nice to meet you"|[..],end:"."}
function xOrder(a,Q){
  const d=el('div','xorder'), line=el('div','xol'), pool=el('div','xop'), ok=[].concat(a.answer).map(xNorm), end=a.end==null?'.':a.end; d.append(line,pool);
  const chips=a.words.map(w=>{ const b=el('button','xw'); b.textContent=w; return b; }), placed=[];
  const at={solved:false,el:d,help(){ if(at.solved) return null; line.dataset.ghost=[].concat(a.answer)[0]+end; d.classList.add('help'); return ()=>d.classList.remove('help'); }}; Q.atoms.push(at);
  const draw=()=>{ line.innerHTML=''; placed.forEach(c=>line.append(c)); if(end) line.append(el('i','xend',end)); pool.innerHTML=''; chips.filter(c=>!placed.includes(c)).forEach(c=>pool.append(c)); line.classList.toggle('has',placed.length>0); };
  chips.forEach(c=>c.addEventListener('click',()=>{ if(at.solved) return; vStop(); stopAll(); if(!xNoTts()) tts(c.textContent,'en',.8);   // Arabic: never the device voice
    if(placed.includes(c)){ placed.splice(placed.indexOf(c),1); draw(); return; }
    placed.push(c); draw();
    if(placed.length===chips.length){ const t=xNorm(placed.map(x=>x.textContent).join(' '));
      if(ok.includes(t)){ at.solved=true; line.classList.add('ok'); xYay(line); xAtomDone(Q,at); }
      else{ xWarn(line); setTimeout(()=>{ placed.length=0; draw(); },800); } } }));
  draw(); return d;
}
// clock (Arabic math, unit 8): {t:"clock",h:6,m:30,mode:"set"|"long"|"read",options?,answer?} — the widget of quiz-math.js: set the hands / read the time
function xClock(a,Q){ const d=el('div','xclk'), at={solved:false,el:d,help(){ return at.solved?null:(w.hint&&w.hint()); }}; Q.atoms.push(at);
  const mode=a.mode||'set', w=clockWidget({h:a.h,m:a.m||0,mode,options:mode==='read'?(a.options||mClockOptions(a.h,a.m||0)):null,answer:a.answer||clockTime(a.h,a.m||0),onWrong:t=>xWarn(t),onDone:()=>{ at.solved=true; xYay(d); xAtomDone(Q,at); }});
  d.append(w); return d; }
// a word to listen to (tap it): its recording, or (English only) the device voice
function xSayAtom(a){ const b=el('button','xsay '+(a.style||''),`<span class="xsw"></span>${SAY_LN}`); $('.xsw',b).textContent=a.text;
  b.onclick=async()=>{ vStop(); stopAll(); if(a.audio){ try{ await playFile(new URL(a.audio,X.base).href); return; }catch(e){} } if(!xNoTts()) await tts(a.text,'en',.8); }; return b; }

function xArtAtom(a){ const d=el('div','xartbox '+(a.frame?'frame':'')+(a.h?' fixh':'')); if(a.h) d.style.setProperty('--ah',a.h+'em'); else if(a.w) d.style.width=a.w+'em'; d.innerHTML=xArt(a.art,X.base); return d; }
// a picture with writing places around it (book "read the word and write it in the right place"): {t:"pins",art,w,pins:[{x,y,text:"[[أب:box,wide]]"}]} (x,y = % of the frame, the place's centre)
function xPins(a,Q){ const d=el('div','xpins'); if(a.w) d.style.width=a.w+'em';
  const im=el('div','xpimg'); im.innerHTML=xArt(a.art,X.base); d.append(im);
  (a.pins||[]).forEach(p=>{ const s=el('div','xpin'); s.style.left=p.x+'%'; s.style.top=p.y+'%'; xInline(p.text,Q,s); d.append(s); }); return d; }
function xRow(a,Q){ const d=el('div',(a.t==='col'?'xcol ':'xrow ')+(a.style||'')); d.style.setProperty('--cols',a.items.some(i=>i&&xIsAna(i.text))?1:(a.cols||a.items.length)); if(a.gap!=null) d.style.gap=a.gap+'em'; a.items.forEach(i=>d.append(xAtom(i,Q))); return d; }   // analysis words (xIsAna): one word per line
function xInline(str,Q,host){
  String(str).split(/(\[\[.*?\]\]|\{\{.*?\}\})/).forEach(part=>{ const m=part.match(/^\[\[(.*)\]\]$/), g=part.match(/^\{\{(.*)\}\}$/); if(m) host.append(xBlank(m[1],Q)); else if(g) host.append(el('span','xia',xArt(g[1],X.base))); else if(part){ const s=el('span'); s.innerHTML=part; host.append(...s.childNodes); } });
}
// a blank the child types into. [[answer]] [[a|b]] (alternatives) [[>7]] [[<5]] (any number bigger / smaller); flags after ":" : box, wide, circ, tiny
function xBlank(spec,Q){
  const fm=spec.match(/^(.*):((?:box|wide|tiny|circ)(?:,(?:box|wide|tiny|circ))*)$/), [ans,fl='']=fm?[fm[1],fm[2]]:[spec,''], flags=fl.split(',').filter(Boolean), alts=ans.split('|').map(xNorm), rm=alts.length===1&&alts[0].match(/^([<>])(\d+)$/);
  const test=v=>{ v=xNorm(v); if(!v) return false; if(rm){ const n=+v; return /^\d+$/.test(v)&&(rm[1]==='>'?n>+rm[2]:n<+rm[2]); } return alts.includes(v); };
  const show=rm?(rm[1]==='>'?+rm[2]+1:Math.max(0,+rm[2]-1)):ans.split('|')[0], max=Math.max(...alts.map(s=>s.length));
  const w=el('span','xbl '+flags.map(x=>'f-'+x).join(' ')), inp=el('input','xin'), gh=el('i','xgh',show);
  w.style.setProperty('--n',Math.max(2,String(show).length)); inp.type='text'; inp.autocomplete='off'; inp.autocapitalize='none'; inp.spellcheck=false; inp.setAttribute('aria-label','Answer');
  if(/^\d+$|^[<>]\d+$/.test(ans)) inp.inputMode='numeric'; inp.dir=/[\u0600-\u06FF]/.test(ans)?'rtl':'ltr'; inp.lang=wsLang(ans);
  w.append(inp,gh);
  const a={solved:false,el:w,help(){ if(a.solved) return null; w.classList.add('help'); return ()=>w.classList.remove('help'); }}; Q.atoms.push(a);
  let idle=0;
  const win=()=>{ clearTimeout(idle); if(a.solved) return; inp.readOnly=true; inp.tabIndex=-1; w.classList.add('ok'); xYay(w); xAtomDone(Q,a);
    const all=$$('.xbl:not(.ok) .xin',$('#xPages')), nx=all.find(i=>w.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_FOLLOWING); if(nx){ if(isIOS()) nx.focus({preventScroll:true}); else setTimeout(()=>nx.focus({preventScroll:false}),250); } else inp.blur(); };   // (iOS: the next blank takes the focus inside the typing event, so the keyboard stays open)
  const bad=()=>{ clearTimeout(idle); if(a.solved||!inp.value) return; xWarn(w); setTimeout(()=>{ inp.value=''; inp.focus({preventScroll:true}); },800); };
  inp.addEventListener('input',()=>{ clearTimeout(idle); if(!inp.value||a.solved) return; if(test(inp.value)) return win(); if(rm){ if(inp.value.length>=2) idle=setTimeout(bad,900); else idle=setTimeout(bad,1400); } else if(xNorm(inp.value).length>=max) bad(); });
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); test(inp.value)?win():bad(); } });
  return w;
}
const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

// choose: tap the right option(s). opts: text, or {art}; labels: upper (A.) lower (a.) paren ((A)) none; style: box (boxed numbers), ul (underline instead of circle)
function xMcq(a,Q){
  const d=el('div','xmcq '+(a.style||'')+(a.stack?' stack':'')), ans=[].concat(a.answer); d.style.setProperty('--cols',a.cols||(a.stack?1:a.opts.length));
  if(a.lead) d.append(el('span','xlead',a.lead));
  const L=a.labels||'upper', lab=i=>L==='none'?'':isAr()?['أ','ب','ج','د','ه','و'][i]||'':L==='lower'?String.fromCharCode(97+i):String.fromCharCode(65+i);   // the letter alone, drawn in a circle (css .xl)
  let got=0; const bs=[], need=a.any?1:ans.length;
  const at={solved:false,el:d,help(){ const on=ans.filter(i=>!bs[i].classList.contains('ok')); on.forEach(i=>bs[i].classList.add('help')); return ()=>on.forEach(i=>bs[i].classList.remove('help')); }}; Q.atoms.push(at);
  a.opts.forEach((o,i)=>{ const b=el('button','xo',`${lab(i)?`<span class="xl">${lab(i)}</span>`:''}<span class="xv"></span>`); bs.push(b); const v=$('.xv',b);
    if(o&&o.art){ v.innerHTML=xArt(o.art,X.base); if(o.h) v.style.setProperty('--ah',o.h+'em'); } else v.innerHTML=o; if(typeof o==='string'&&/\u0650/.test(o)) b.classList.add('xkasra'); d.append(b);
    b.addEventListener('click',()=>{ if(at.solved||b.classList.contains('ok')) return;
      if(ans.includes(i)){ b.classList.add('ok'); xYay(b); if(++got>=need) xAtomDone(Q,at); } else xWarn(b); }); });
  (a.preIdx||[]).forEach(i=>{ bs[i].classList.add('ok','pre'); got++; });   // a worked example INSIDE a multi-answer row (the book's circled example word): shown done, the rest still to solve
  if(a.pre){ Q.atoms.pop(); bs[ans[0]].classList.add('ok'); d.classList.add('pre'); }   // the worked example: already done
  return d;
}

// colour: tap circles until there are n coloured ones. {t:"fill",n:4,total:10,cols:5}
function xFill(a,Q){
  const d=el('div','xfill'); d.style.setProperty('--cols',a.cols||5); if(a.size) d.style.setProperty('--cs',a.size+'em'); let on=0; const cs=[];
  const at={solved:false,el:d,help(){ const off=cs.filter(c=>!c.classList.contains('on')).slice(0,a.n-on); off.forEach(c=>c.classList.add('help')); return ()=>off.forEach(c=>c.classList.remove('help')); }}; Q.atoms.push(at);
  for(let i=0;i<(a.total||10);i++){ const c=el('button','xc'); cs.push(c); d.append(c);
    c.addEventListener('click',()=>{ if(at.solved) return; if(c.classList.contains('on')){ c.classList.remove('on'); on--; return; }
      if(on>=a.n){ xWarn(c); return; } c.classList.add('on'); on++; if(on===a.n){ xYay(d); d.classList.add('ok'); xAtomDone(Q,at); } }); }
  return d;
}

// number tree: {t:"bond",top:"6",l:"[[2]]",r:"4"} (each box takes text or a blank)
function xBond(a,Q){
  const d=el('div','xbond'); d.innerHTML='<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M50 24L22 37M50 24L78 37" fill="none" vector-effect="non-scaling-stroke"/></svg>';
  [['top',a.top],['l',a.l],['r',a.r]].forEach(([k,v])=>{ const b=el('div','xbox '+k); xInline(v,Q,b); d.append(b); }); return d;
}

// match: {t:"link",dir:"v"|"h",a:[items],b:[items],pairs:[[0,1],..]}  items: text or {art}. Drag a line, or tap one then the other.
function xLink(a,Q){
  const d=el('div','xlink '+(a.dir==='h'?'h':'v')), A=el('div','xla'), B=el('div','xlb'); d.append(A,B,el('div','xlsvg'));
  const mk=(list,side,host)=>list.forEach((o,i)=>{ const e=el('button','xit',''); e.dataset.side=side; e.dataset.i=i; if(o&&o.art){ e.innerHTML=xArt(o.art,X.base); if(o.w) e.style.setProperty('--aw',o.w+'em'); } else e.innerHTML=o; host.append(e); });
  mk(a.a,'a',A); mk(a.b,'b',B); if((a.pre||[]).length) $$('.xit',d).forEach(e=>{ if(a.pre.some(p=>(e.dataset.side==='a'?p[0]:p[1])===+e.dataset.i)) e.classList.add('pre'); });
  if(a.circ) d.classList.add('circ'); const L={d,pairs:a.pairs,links:(a.pre||[]).map(p=>({i:p[0],j:p[1],ok:true})),sel:null,drag:null}; X.links.push(L); const need=a.pairs.length;
  const at={solved:L.links.length>=a.pairs.length,el:d,help(){ L.ghost=a.pairs.filter(p=>!L.links.some(l=>l.i===p[0]&&l.j===p[1])); xDrawLinks(L); return ()=>{ L.ghost=null; xDrawLinks(L); }; }}; if(!at.solved) Q.atoms.push(at);
  const ptOf=e=>e&&e.closest('.xit'), pt=(e,ev)=>{ const r=d.getBoundingClientRect(); return [ev.clientX-r.left,ev.clientY-r.top]; };
  const tryPair=(x,y)=>{ const [ea,eb]=x.dataset.side==='a'?[x,y]:[y,x], i=+ea.dataset.i, j=+eb.dataset.i;
    if(L.links.some(l=>l.i===i||l.j===j)){ xWarn(x); return; }
    if(a.pairs.some(p=>p[0]===i&&p[1]===j)){ L.links.push({i,j,ok:true}); xDrawLinks(L); xYay(eb); if(L.links.length>=need) xAtomDone(Q,at); }
    else{ const bad={i,j,ok:false}; L.links.push(bad); xDrawLinks(L); xWarn(eb); setTimeout(()=>{ L.links=L.links.filter(l=>l!==bad); xDrawLinks(L); },800); } };
  d.addEventListener('pointerdown',e=>{ const p=ptOf(e.target); if(!p||at.solved) return; L.drag={from:p,x:e.clientX,y:e.clientY,moved:false}; d.setPointerCapture&&d.setPointerCapture(e.pointerId); e.preventDefault(); });
  d.addEventListener('pointermove',e=>{ if(!L.drag) return; if(Math.hypot(e.clientX-L.drag.x,e.clientY-L.drag.y)>6) L.drag.moved=true; if(L.drag.moved){ L.rub=pt(d,e); xDrawLinks(L); } });
  const end=e=>{ if(!L.drag) return; const f=L.drag.from, moved=L.drag.moved; L.drag=null; L.rub=null;
    const t=ptOf(document.elementFromPoint(e.clientX,e.clientY)); const ok=t&&d.contains(t)&&t.dataset.side!==f.dataset.side;
    if(moved){ if(ok) tryPair(f,t); L.sel=null; }
    else if(L.sel&&L.sel!==f&&L.sel.dataset.side!==f.dataset.side){ tryPair(L.sel,f); L.sel=null; } else L.sel=L.sel===f?null:f;
    $$('.xit',d).forEach(x=>x.classList.toggle('sel',x===L.sel)); xDrawLinks(L); };
  d.addEventListener('pointerup',end); d.addEventListener('pointercancel',()=>{ L.drag=null; L.rub=null; xDrawLinks(L); });
  return d;
}
function xDrawLinks(L){
  const d=L.d, svg=$('.xlsvg',d), r=d.getBoundingClientRect(), h=d.classList.contains('h'); if(!r.width) return;
  const anchor=(e)=>{ const q=e.getBoundingClientRect(), a=e.dataset.side==='a'; return h?[(a?q.right:q.left)-r.left,q.top+q.height/2-r.top]:[q.left+q.width/2-r.left,(a?q.bottom:q.top)-r.top]; };
  const items=$$('.xit',d), P=(s,i)=>anchor(items.find(e=>e.dataset.side===s&&+e.dataset.i===i));
  let s=''; items.forEach(e=>{ const [x,y]=anchor(e); s+=`<circle cx="${x}" cy="${y}" r="${r.width*.008+2}" class="xdot"/>`; });
  const line=(p,q,c)=>`<path d="M${p[0]},${p[1]}L${q[0]},${q[1]}" class="${c}"/>`;
  (L.ghost||[]).forEach(p=>s+=line(P('a',p[0]),P('b',p[1]),'xlg'));
  L.links.forEach(l=>s+=line(P('a',l.i),P('b',l.j),l.ok?'xlok':'xlbad'));
  if(L.rub&&L.drag){ const f=anchor(L.drag.from); s+=line(f,L.rub,'xlrub'); }
  svg.innerHTML=`<svg viewBox="0 0 ${r.width} ${r.height}" width="${r.width}" height="${r.height}">${s}</svg>`;
}


// weekly assessments with several models: the models follow each other INSIDE the pages like in the book (no page per model, no empty rest of a page) (Ahmed 2026-11-18).
// units = model heading, section bar, a picture with its question...; each goes in the page while it fits, else on the next page. Pages are renumbered.
function xPackWhenReady(run){
  const imgs=$$('img',$('#xPages')).filter(i=>!i.complete); let n=imgs.length, done=false;
  const go=()=>{ if(done||run!==X.run) return; done=true; xPack(); xFit(); };
  if(!n) return requestAnimationFrame(()=>requestAnimationFrame(go));
  imgs.forEach(i=>{ const f=()=>{ if(--n<=0) go(); }; i.addEventListener('load',f,{once:true}); i.addEventListener('error',f,{once:true}); }); setTimeout(go,2500);
}
function xPack(){
  const pgs=X.pages.slice(); if(pgs.length<2) return; const units=[];
  pgs.forEach(pg=>{ const fl=$('.xflow',pg), h=$('.xmodel',pg); let cur=[];
    if(h) units.push({keep:true,n:[h]});
    [...fl.children].forEach(c=>{
      if(c.classList.contains('xsec')){ units.push({keep:true,n:[c]}); cur=[]; }
      else if(c.classList.contains('xq')){ cur.push(c); units.push({keep:false,n:cur}); cur=[]; }
      else cur.push(c); });
    if(cur.length) units.push({keep:false,n:cur}); });
  const merged=[]; let carry=[];
  units.forEach(u=>{ if(u.keep) carry=carry.concat(u.n); else { merged.push(carry.concat(u.n)); carry=[]; } });
  if(carry.length) merged.push(carry);
  const first=pgs[0], foot=$('.xfoot',first).cloneNode(true);
  const mk=()=>{ const q=first.cloneNode(false); const fl=document.createElement('div'); fl.className='xflow'; q.append(fl); q.append(foot.cloneNode(true)); first.parentNode.append(q); return q; };
  pgs.forEach((pg,i)=>{ const h=$('.xmodel',pg); if(h&&h.parentNode) h.parentNode.removeChild(h); if(i>0) pg.parentNode.removeChild(pg); });
  X.pages=[first]; first.style.removeProperty('--fs'); X.d.pages[+first.dataset.i].fs=null; $('.xflow',first).innerHTML='';
  const over=pg=>{ const fl=$('.xflow',pg), ft=$('.xfoot',pg), top=fl.getBoundingClientRect().top, last=fl.lastElementChild; return !!last&&last.getBoundingClientRect().bottom-top>ft.getBoundingClientRect().top-top-2; };
  let cur=first;
  merged.forEach(u=>{ const fl=$('.xflow',cur), had=fl.children.length; u.forEach(x=>fl.append(x));
    if(had&&over(cur)){ cur=mk(); cur.dataset.i=first.dataset.i; X.pages.push(cur); u.forEach(x=>$('.xflow',cur).append(x)); } });
}

// ---------- screen fit ----------
function xTabLabel(p){ const t=p.tab||p.chip||p.title||'', m=String(t).match(/[0-9\u0660-\u0669]+\s*$/); return p.tab||(m?m[0].trim():t); }
function xShow(gi,first){   // only the pages of assessment gi are on screen; the others wait behind their buttons
  X.cur=gi; const on=X.stack?X.pages.map((_,i)=>i):X.groups[gi].pages; X.pages.forEach((p,i)=>p.hidden=!on.includes(i));
  $$('.xchip').forEach((b,i)=>b.classList.toggle('on',i===gi));
  if(!first){ stopAll(); vStop(); xFit(); $('#xScroll').scrollTop=0; }
}
function xFit(){
  const sc=$('#xScroll'); if(!sc||$('#exam').hidden) return; const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16,
    cw=sc.clientWidth-rem*.5, ch=sc.clientHeight-rem*.5, ratio=(X.d&&X.d.ratio)||.707, portrait=matchMedia('(max-aspect-ratio:1/1)').matches;
  const w=portrait?Math.min(cw,ch*ratio):cw;
  const xd=portrait&&w<600?30:50, k=50/xd;   // bigger text (Ahmed 2026-12-17) on narrow portrait screens (--xd = sheet width in em; 50 = old)
  sc.classList.toggle('portrait',portrait); X.pages.forEach(p=>{ p.style.setProperty('--pw',w+'px'); p.style.setProperty('--xd',xd); p.style.setProperty('--ph',w/ratio*k+'px'); p.style.setProperty('--x-link-gap',k>1?'3.2em':''); p.classList.toggle('xk',k>1); });
  X.pages.filter(p=>!p.hidden).forEach(xFitPage); X.links.forEach(xDrawLinks);
}
// a sheet's text can be a little too long for its page on some screens (the smallest sizes of text and icons do not shrink): make the questions' text smaller until all fits
function xFitPage(p){
  const base=p.classList.contains('xk')?1:+(X.d.pages[+p.dataset.i].fs||1), fl=$('.xflow',p), ft=$('.xfoot',p); let fs=base; p.style.setProperty('--fs',fs);
  for(let k=0;k<6;k++){ const last=fl.lastElementChild; if(!last) break; const top=fl.getBoundingClientRect().top, need=last.getBoundingClientRect().bottom-top, have=ft.getBoundingClientRect().top-top-2;
    if(need<=have||fs<=.72) break; fs=Math.max(.72,fs*Math.max(.7,have/need)*.99); p.style.setProperty('--fs',fs); }
}
addEventListener('resize',()=>{ clearTimeout(xFit.t); xFit.t=setTimeout(xFit,120); });
;
/* ===== js/tool.js ===== */
/* TOOLS — helper sheets the school sends (yellow round markers on the map), shown as one interactive slide in a popup.
   Today: "make-numbers" (Math). Subject.json: a lesson gets "tools":[{"id":"make-numbers","label":"Tool","title":"Make numbers"}] for the map marker,
   and a lesson gets "tool":"make-numbers","toolN":5 for the small arcs button beside Home/Map (opens the same slide over the lesson, X closes it).
   Sounds: data/tools/make-numbers/<one>-and-<four>-make-<five>.mp3 (both orders). */
/* ONE tool gear everywhere (map road, map grid, lesson rail, question header): the gear picture with the tool's OWN name inside, never the word "Tool".
   TOOLS is the one list of tools: a new tool = one line here (+ its popup). toolLabel(id) gives the name inside the gear (css/tool.css .tgn). */
const TOOLS={'make-numbers':{name:'Make numbers'}};
const toolName=id=>(TOOLS[id]||{}).name||'Tool';
function toolLabel(id){ return `<span class="tgn">${toolName(id).split(' ').join('<br>')}</span>`; }
const TW='zero one two three four five six seven eight nine ten'.split(), TCOL=['#E0412C','#2A7FD8','#2FA8A0','#D8396B','#F08A2C','#2A7FD8','#3FA34D','#8A5CC9','#E0412C','#2FA8A0','#2A7FD8'];
document.addEventListener('click',e=>{ if(e.target.closest('.qtool')) toolOpen(LESSON&&LESSON.toolN); });
const ARC=['#E0412C','#2A7FD8','#3FA34D','#F2B01E','#8A5CC9','#D8396B'];
const tl={n:5,on:{},run:0};
function arcPath(a,b,T){ const x=i=>i*100+50, dist=Math.abs(b-a), h=6+Math.max(70,dist/T*270)*1.33;
  return dist?`M${x(a)} 6C${x(a)} ${h} ${x(b)} ${h} ${x(b)} 6`:`M${x(a)-26} 6C${x(a)-26} 96 ${x(a)+26} 96 ${x(a)+26} 6`; }
function arcAdd(svg,a,b,T,cls){ const p=document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',arcPath(a,b,T)); p.setAttribute('class','tlarc '+cls); p.style.stroke=ARC[Math.min(a,b)%ARC.length]; svg.append(p); }
const tlSound=(a,b)=>`data/tools/make-numbers/${TW[a]}-and-${TW[b]}-make-${TW[a+b]}.mp3`;
function toolOpen(n){
  tl.n=null; tl.on={}; let o=$('#toolPop');
  if(!o){ o=el('div','overlay toolpop'); o.id='toolPop'; o.innerHTML=`<div class="tlcard" role="dialog" aria-label="Make numbers"><button class="rb popx tlx" aria-label="Close">${ICON.close}</button><div class="tlbody"></div></div>`;
    document.body.append(o); o.addEventListener('click',e=>{ if(e.target===o) toolClose(); }); $('.tlx',o).addEventListener('click',toolClose);
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!o.hidden) toolClose(); }); }
  o.hidden=false; toolDraw(); if(anim) G.from($('.tlcard',o),{scale:.92,opacity:0,duration:TM('--t-pop',.22),ease:'power2.out',clearProps:'transform,opacity'});
}
function toolClose(){ const o=$('#toolPop'); if(o) o.hidden=true; tl.run++; vStop(); }
function toolDraw(){
  const T=tl.n, body=$('#toolPop .tlbody'), N=T==null?0:T; tl.on={};
  const rows=[]; for(let a=0;a<=N-a;a++) rows.push(a);
  body.innerHTML=`<h2 class="tlh">Make</h2><p class="tlhint"${T==null?'':' hidden'}>Choose the number</p><svg class="tlarr" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3v34M7 26l13 15 13-15"/></svg><div class="tltgt">${[5,6,7,8,9,10].map(k=>`<button class="tlt${k===T?' on':''}" data-n="${k}" style="--c:${TCOL[k]}"><b>${k}</b></button>`).join('')}</div>
    <div class="tlrow" style="--n:${T==null?6:T+1}">${T==null?'':Array.from({length:T+1},(_,i)=>`<button class="tld" data-i="${i}" style="--c:${TCOL[i]}"><b>${i}</b></button>`).join('')}</div>
    <svg class="tlarcs" viewBox="0 0 ${(N+1)*100} 300" preserveAspectRatio="none" aria-hidden="true"></svg>
    <div class="tllist">${T==null?'':rows.map(a=>`<button class="tls" data-a="${a}"><b style="color:${TCOL[a]}">${a}</b> <i>and</i> <b style="color:${TCOL[T-a]}">${T-a}</b> <i>make</i> <b class="m">${T}</b></button>`).join('')}</div>`;
  if(T!=null){ const sv=$('.tlarcs',body); for(let a=0;a<=T-a;a++) arcAdd(sv,a,T-a,T,'ghost'); }
  $$('.tlt',body).forEach(b=>b.addEventListener('click',()=>{ tl.n=+b.dataset.n; vStop(); tl.run++; toolDraw(); if(anim) G.from($('.tlrow',body),{opacity:0,y:-10,duration:.25,clearProps:'all'}); }));
  $$('.tld',body).forEach(b=>b.addEventListener('click',()=>toolPick(+b.dataset.i)));
  $$('.tls',body).forEach(b=>b.addEventListener('click',()=>toolPick(+b.dataset.a)));
}
async function toolPick(a){
  const T=tl.n, b=T-a, lo=Math.min(a,b), body=$('#toolPop .tlbody'), svg=$('.tlarcs',body); vStop(); const run=++tl.run;
  $$('.tld',body).forEach(d=>d.classList.toggle('now',+d.dataset.i===a||+d.dataset.i===b));
  $$('.tlarc.on',svg).forEach(q=>q.remove()); $$('.tls',body).forEach(r=>r.classList.remove('on','pop'));
  arcAdd(svg,a,b,T,'on'+(anim?' draw':''));
  const row=$(`.tls[data-a="${lo}"]`,body); row.classList.add('on'); void row.offsetWidth; row.classList.add('pop');
  try{ await playFile(tlSound(a,b)); }catch(e){}
}
;
/* ===== js/explainer.js ===== */
/* EXPLAINER — ONE template for animated explanations (motion + voice) inside the app. Not a video: the app draws and moves
   everything itself, so the same template shows any lesson from DATA only. How to add a lesson: docs/explain-lessons.md.
   In the app: lesson.json "layout":"explain", "pages" = number of steps, "explain": {nums, steps}. Each step = one page (the app's dots/swipe),
   it plays by itself then goes on; rail = Read/Stop + Restart; the car moves with every line; star when every page was played.
   Data: nums {n: audio}  steps [{name, beats:[{say, audio, hl?, gap?, do:[actions]}]}]   a beat = one line + its motion; ends when both end.
   Actions:
     {scene:"pic", img, w, h}                        the book picture (in its white frame); points below are picture pixels
     {scene:"tree"|"pond", actors:{id:{kind:"bird"|"fish",color,x,y,face}}}   drawn scene with own actors
     {enter:ids,from,gap} {leave:ids,to}             actors fly / swim in or away
     {scene:"data", cols:[{k,n,color}], items:[[col,x,y]..], tx, tw}  Math 6-1: things + table DRAWN by the template;  {mark:{col:i}} marks ONE thing, says its number, colours its table box (bottom up), next one…
     {pop:{a,b,mode:"pop"|"in"|"out"}}  things a..b-1 of a line scene bounce / come in / fly out;  scene line + show:n = how many are there at first
     {count:ids|pts:[[x,y]..], start, color}         bounce + number badge + number said (waits for the line)
     {ring:ids|pts, r, color, id} {unring:id|"all"}  hand-drawn ring round a group
     {hold:n, on:ringId, color}                      the number of a group 'in your head' (one badge, said); then {count:ids, start:n+1, keep:true} counts on
     {scene:'pic', frame:false}                      a picture made of framed parts: no big white frame behind it
     {scene:'free', items:[{id,img,x,y,w,h}], ih, top, bg:'<svg shapes>', frame:false}  separate pictures that move: {move:[{id,x,y}],ms} slides them together, {guide:{x0,y0,x1,y1,color}} draws a dotted line (Math 5-1)
     {link:[[[x,y],[x,y]]..], color, r, id}         "What is the difference?": pairs joined by lines one by one; the ones left over are the difference
     {cross:true, pts, r, color}                     things that go away (subtraction) are crossed out one by one
     {head:{t:["17","-","3","="],slots:5}} {head:{t:["14"],more:true}}   the calculation written large at the top, then its answer
     {eq:["2","+","3","=","5"]} {eqState:"show"|"dim"} {lit:i,color,value} {pulse:i}   the number sentence on top
     {fly:"2", from:ringId, to:i, color}             a group's number flies into the sentence
     {add:"text", color, card} {line:"break"|"clear"} the story is WRITTEN as normal text (colour = underline of the group; card:true = one card, e.g. the answer "8 cats")
     {split:{n,a,b}} {note:"Keep 10, then add 1 and 4"}   the book's number tree (n -> the ten + the rest) and its dotted note (Math 7-5, EN + AR)
     {order:{chunks, colors, audios}}                Try: the child taps or drags the pieces in order; they are written as text
     {ask:{options, answer, to, color}} {circles:{n,slots}} {cheer:true} {wait:ms}
     {write:{text:"2 + 3 = 5", keys}}              Try: the child WRITES the sentence with the app keypad (dash under each place)
     {pick:{boxes:[[x0,y0,x1,y1]..], answer}}       the child taps the right part of the picture (e.g. picture A, B or C)
   read:true on a beat = it re-reads the last written sentence; hl = [[start,end] s per word] -> the word lights up while the line re-reads the story (made by tools/lessons/explain_voice.py). */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const W=1000,H=640;
const COL={orange:'#FF8A1F',blue:'#2E8FEA',green:'#3A9A2C',red:'#E8443A',black:'#3B3F4A',pink:'#E8457A'};
const col=c=>COL[c]||c||'#2A7FD8';
const shade=(hex,k)=>{ const n=parseInt(hex.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));
  return '#'+[f(n>>16),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join(''); };
const ease={out:p=>1-Math.pow(1-p,3), inout:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, back:p=>{ const c=1.7; return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2); }};
const mk=(tag,attrs,html)=>{ const e=document.createElementNS(NS,tag); for(const k in attrs||{}) e.setAttribute(k,attrs[k]); if(html!=null) e.innerHTML=html; return e; };
const hel=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };
// a word the child picks = THE choice button (quiz.js qChBtn, look only in css/qlayout.css; Marwa 2026-11-06)
const xChip=(t,more)=>{ const b=qChBtn(String(t),true); b.classList.add('alopt','alchip','xpick'); if(more) b.classList.add(more); return b; };
const STOP={stop:1};

/* ---------- drawings (our own vector art; colours from data) ---------- */
const ART={
  bird(c){ const d=shade(c,.78), l=shade(c,1.35);
    return `<g class="xb-body"><path d="M-28 6 L-54 -8 L-50 18 Z" fill="${d}" stroke="#6B2E0C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-6 26 v12 M10 26 v12" stroke="#9A5A12" stroke-width="4" stroke-linecap="round"/>
      <ellipse rx="36" ry="30" fill="${c}" stroke="#6B2E0C" stroke-width="3.5"/>
      <ellipse cx="8" cy="10" rx="20" ry="15" fill="${l}" opacity=".85"/>
      <g class="xb-wing"><path d="M-20 -2 q16 -30 36 -4 q-16 14 -36 4z" fill="${d}" stroke="#6B2E0C" stroke-width="3" stroke-linejoin="round"/></g>
      <circle cx="16" cy="-10" r="8" fill="#fff" stroke="#6B2E0C" stroke-width="2.5"/><circle cx="19" cy="-10" r="4" fill="#222"/>
      <path d="M32 -6 L50 1 L32 9 Z" fill="#FFC928" stroke="#6B2E0C" stroke-width="2.5" stroke-linejoin="round"/></g>`; },
  fish(c){ const d=shade(c,.75), l=shade(c,1.45);
    return `<g class="xb-body"><g class="xb-tail"><path d="M-30 0 L-56 -20 Q-48 0 -56 20 Z" fill="${d}" stroke="#2B1A10" stroke-width="3" stroke-linejoin="round"/></g>
      <ellipse rx="38" ry="22" fill="${c}" stroke="#2B1A10" stroke-width="3.5"/>
      <path d="M-4 -20 q10 -16 22 -2" fill="${d}" stroke="#2B1A10" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-10 6 q10 10 22 2" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="20" cy="-5" r="7" fill="#fff" stroke="#2B1A10" stroke-width="2.5"/><circle cx="22" cy="-5" r="3.5" fill="#111"/></g>`; }
};
const SCENES={
  tree:`<defs><linearGradient id="xsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FE1FF"/><stop offset="1" stop-color="#E6F8FF"/></linearGradient></defs>
    <rect x="-800" y="-600" width="2600" height="1500" fill="#C9EEFF"/><rect x="-800" width="2600" height="${H}" fill="url(#xsky)"/>
    <circle cx="905" cy="215" r="44" fill="#FFE45C" stroke="#FFC928" stroke-width="8"/>
    <g fill="#fff" opacity=".9"><ellipse cx="120" cy="215" rx="58" ry="20"/><ellipse cx="160" cy="200" rx="38" ry="22"/><ellipse cx="760" cy="250" rx="50" ry="16"/></g>
    <path d="M-800 490 Q-300 460 0 500 Q250 455 500 495 T1000 480 Q1400 470 1800 490 V1100 H-800Z" fill="#8BD650"/><path d="M-800 545 Q-300 520 0 548 Q300 515 620 548 T1000 535 Q1400 525 1800 545 V1100 H-800Z" fill="#5DBB3A"/>
    <path d="M118 600 Q132 470 128 330 L172 330 Q168 470 186 600Z" fill="#9A5A2A" stroke="#6B2E0C" stroke-width="4"/>
    <path d="M160 392 Q500 372 880 388" fill="none" stroke="#6B2E0C" stroke-width="22" stroke-linecap="round"/>
    <path d="M160 392 Q500 372 880 388" fill="none" stroke="#A9662F" stroke-width="15" stroke-linecap="round"/>
    <g fill="#4FB23A" stroke="#2F7D24" stroke-width="4"><circle cx="100" cy="290" r="62"/><circle cx="185" cy="258" r="72"/><circle cx="150" cy="330" r="52"/><circle cx="235" cy="320" r="44"/></g>
    <g fill="#6CCB45"><ellipse cx="880" cy="384" rx="30" ry="15"/><ellipse cx="520" cy="372" rx="22" ry="11"/></g>`,
  pond:`<defs><linearGradient id="xsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FE1FF"/><stop offset="1" stop-color="#E6F8FF"/></linearGradient>
    <radialGradient id="xwater" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#7FD4FF"/><stop offset="1" stop-color="#2E9BE0"/></radialGradient></defs>
    <rect x="-800" y="-600" width="2600" height="1500" fill="#C9EEFF"/><rect x="-800" width="2600" height="${H}" fill="url(#xsky2)"/>
    <path d="M-800 245 Q-300 225 0 250 Q250 215 500 245 T1000 235 Q1400 225 1800 245 V1100 H-800Z" fill="#7FD04A"/>
    <ellipse cx="500" cy="440" rx="390" ry="170" fill="#9A9AA8" stroke="#6E6E7C" stroke-width="5"/>
    <ellipse cx="500" cy="440" rx="370" ry="152" fill="url(#xwater)"/>
    <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"><path d="M250 400 q15 -8 30 0 q15 8 30 0"/><path d="M680 500 q15 -8 30 0 q15 8 30 0"/><path d="M470 560 q15 -8 30 0"/></g>
    <g fill="#E8457A"><circle cx="130" cy="290" r="10"/><circle cx="160" cy="300" r="10"/><circle cx="860" cy="292" r="10"/></g>`
};

/* ---------- player ---------- */
function mount(root, data, opt){
  opt=opt||{}; const base=opt.base||'';
  root.classList.add('xpl'); root.classList.toggle('xwide',!!data.wide); root.innerHTML='';
  const svg=mk('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'xMidYMid meet',class:'xpl-svg','aria-hidden':'true'});
  const Lbg=mk('g'), Lring=mk('g'), Lact=mk('g'), Lbadge=mk('g'), Leq=mk('g'), Lfx=mk('g');
  svg.append(Lbg,Lring,Lact,Lbadge,Leq,Lfx);
  const stageEl=hel('div','xpl-stage'); stageEl.append(svg);
  const cap=hel('div','xpl-cap'), capT=hel('p','xpl-capt'); capT.dir=data.lang==='ar'?'rtl':'ltr'; cap.append(capT);
  const askRow=hel('div','xpl-ask'), line=hel('div','xpl-line'); if(data.lang==='ar') line.dir='rtl'; cap.append(line,askRow);   // Arabic: the sentence builds from the right
  root.append(stageEl,cap);

  /* clock: everything waits on a virtual time; leaving the page (the element is gone) stops everything */
  const X={vt:0,last:null,jobs:[],gen:0,fast:false,step:0,playing:false};
  const loop=t=>{ if(!root.isConnected){ X.gen++; X.jobs=[]; X.playing=false; return; }   // the page changed: the app already stopped the sound
  if(X.last==null) X.last=t; const dt=Math.min(100,t-X.last); X.last=t; X.vt+=dt;
    const now=X.vt, keep=[], fire=[]; X.jobs.forEach(j=>{ if(now>=j.at) fire.push(j); else { keep.push(j); if(j.tick) j.tick(now); } });
    X.jobs=keep; fire.forEach(j=>j.fn()); X.raf=requestAnimationFrame(loop); };
  X.raf=requestAnimationFrame(loop);
  const live=g=>{ if(g!==X.gen) throw STOP; };
  const wait=ms=>{ const g=X.gen; if(X.fast||ms<=0) return Promise.resolve(); return new Promise(r=>X.jobs.push({at:X.vt+ms,fn:r})).then(()=>live(g)); };
  const tween=(ms,fn,e)=>{ const g=X.gen; e=e||ease.inout; if(X.fast||ms<=0){ fn(1); return Promise.resolve(); }
    const t0=X.vt; return new Promise(r=>{ const j={at:t0+ms,fn:()=>{ fn(1); r(); },tick:vt=>{ if(vt<t0+ms) fn(e(Math.max(0,(vt-t0)/ms))); }}; X.jobs.push(j); }).then(()=>live(g)); };

  /* sounds go through the app's own player (opt.play = playFile: the audio library first, then the file in the app).
     A sound that is not there yet: the line just takes the time it needs. */
  const sayMs=t=>Math.max(1400,(t||'').split(/\s+/).filter(Boolean).length*420+500);
  function play(path,fallbackMs){
    const g=X.gen; if(X.fast) return Promise.resolve();
    if(!path||!opt.play) return wait(fallbackMs||0);
    const t0=X.vt; return Promise.resolve(opt.play(base+path)).then(()=>live(g),()=>{ live(g); return wait((fallbackMs||0)-(X.vt-t0)); });
  }

  /* ---------- the drawing state ---------- */
  let A={}, rings={}, eqT=[], badges=[], VH=H, PIC=null;
  let TOP=170;   // a book picture sits under a band of sky that holds the number sentence
  const P=(x,y)=>PIC?[x*PIC.k,TOP+y*PIC.k]:[x,y];
  const setT=a=>a.g.setAttribute('transform',`translate(${a.x} ${a.y}) scale(${a.s*a.face} ${a.s})`);
  /* a LINE of things (people, rabbits, cars…): n things side by side, "Front" at the left end, "Back" at the right end (as in the book).
     d.unit = one picture repeated n times, or d.img = one strip picture with n equal slots (d.w,d.h = its pixels). Coordinates under it are picture px
     (x 0..1000, y below the number band). A line: slots x 120..880. The helper of the data builder (tools/lessons/math-gen/position_u2l1.py) computes them. */
  let LAB={}, IT={};
  /* FREE scene (Math 5-1 lengths): separate see-through pictures (pencils, strings…) that can MOVE. d.items=[{id,img,x,y,w,h}] (picture px, top-left + drawn size),
     d.ih = height of the white panel, d.top = gap above it (default 30). Actions {move:[{id,x,y}],ms} slide things together; {guide:{x0,y0,x1,y1,color,id}} draws a dotted line. */
  function freeScene(d){ PIC={k:1}; const ih=d.ih||420; VH=TOP+ih; const tag=[];
    if(d.frame!==false) tag.push(`<rect x="-9" y="${TOP-9}" width="1018" height="${ih+18}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`);
    if(d.bg) tag.push(`<g transform="translate(0 ${TOP})">${d.bg}</g>`);   // a drawn backdrop (svg shapes in picture px: sky, grass, benches), under the pictures (Math 4-5 park)
    (d.items||[]).forEach((o,i)=>tag.push(`<image data-i="${i}" href="${/^(data:|https?:|\/)/.test(o.img)?o.img:base+o.img}" x="${o.x}" y="${TOP+o.y}" width="${o.w}" height="${o.h}" preserveAspectRatio="none"${o.op!=null?` opacity="${o.op}"`:''}/>`));
    (d.labels||[]).forEach(l=>tag.push(`<text x="${l.x}" y="${TOP+l.y}" font-size="${l.s||38}" font-weight="700" fill="#5a3418" text-anchor="middle" font-family="var(--f-title),sans-serif">${l.t}</text>`));   // A / B / C of a "which picture" choice
    Lbg.innerHTML=tag.join(''); IT={};   // (scene() empties the actors layer afterwards, so the things live in the background layer)
    (d.items||[]).forEach((o,i)=>{ IT[o.id]={e:Lbg.querySelector(`image[data-i="${i}"]`),x:o.x,y:o.y}; }); }
  /* {eat:id, ghost:id2}: the thing is eaten in three bites (it shrinks), then the faded 'eaten' copy appears in its place (Math 4-2: the apple) */
  async function eat(o){ const it=IT[o.eat]; if(!it) return; const e=it.e, x=+e.getAttribute('x'), y=+e.getAttribute('y'), w=+e.getAttribute('width'), h=+e.getAttribute('height'), cx=x+w/2, cy=y+h/2;
    const set=k=>{ e.setAttribute('width',w*k); e.setAttribute('height',h*k); e.setAttribute('x',cx-w*k/2); e.setAttribute('y',cy-h*k/2); };
    let prev=1; for(const k of [.74,.5,.26,0]){ const p0=prev; await tween(X.fast?1:420,v=>set(p0+(k-p0)*v)); prev=k; if(!X.fast) await wait(120); }
    e.setAttribute('opacity',0); const gh=o.ghost&&IT[o.ghost]; if(gh) await tween(500,v=>gh.e.setAttribute('opacity',(o.op||.3)*v)); }
  /* {reveal:{ids:[..], label:{x,y,t,color}}}: the free-scene things appear ONE BY ONE (fade only, never scaled) while the number is said; then the number is written above the group (Ahmed 2026-11-20) */
  async function reveal(o){ const ids=o.ids||[], each=X.fast?0:Math.min(650,1500/Math.max(1,ids.length));
    for(const id of ids){ const it=IT[id]; if(!it) continue; await tween(each,v=>it.e.setAttribute('opacity',v)); it.e.setAttribute('opacity',1); }
    const l=o.label; if(l) Lbg.insertAdjacentHTML('beforeend',`<text x="${l.x}" y="${TOP+l.y}" font-size="${l.s||64}" font-weight="800" fill="${l.color||'#E8560C'}" stroke="#fff" stroke-width="7" paint-order="stroke" text-anchor="middle" font-family="var(--f-ui),sans-serif">${l.t}</text>`); }
  async function move(list,ms){ const L=[].concat(list).map(m=>({...m,it:IT[m.id]})).filter(m=>m.it); const f=L.map(m=>({m,x0:m.it.x,y0:m.it.y}));
    await tween(X.fast?1:(ms||1500),v=>f.forEach(o=>{ const x=o.x0+(o.m.x-o.x0)*v, y=o.y0+(o.m.y-o.y0)*v; o.m.it.e.setAttribute('x',x); o.m.it.e.setAttribute('y',TOP+y); if(v>=1){ o.m.it.x=o.m.x; o.m.it.y=o.m.y; } })); }
  // a dotted line (the book's alignment line) drawn from its start to its end, over the pictures
  async function guide(o){ const [x0,y0]=P(o.x0,o.y0), [x1,y1]=P(o.x1,o.y1); const l=mk('line',{x1:x0,y1:y0,x2:x0,y2:y0,stroke:col(o.color||'black'),'stroke-width':o.w||6,'stroke-dasharray':'3 13','stroke-linecap':'round'}); Lbadge.append(l);
    await tween(X.fast?1:(o.ms||900),v=>{ l.setAttribute('x2',x0+(x1-x0)*v); l.setAttribute('y2',y0+(y1-y0)*v); }); }
  let SC={}, PICD=null;
  function lineScene(d){
    const ends=d.ends||['Front','Back'], tag=[], items=d.items; const card=ih=>`<rect x="-9" y="${TOP-9}" width="1018" height="${ih+18}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`;
    if(items&&d.vert){   // a column (first end above, second below): cells 110 high in the middle, the arrow at its right
      const n=items.length, ih=60+110*n+70; TOP=20; PIC={k:1}; VH=TOP+ih; SC={vert:true,n,y0:60,ch:110,ax:790};
      tag.push(card(ih)); tag.push(`<rect x="400" y="${TOP+60}" width="200" height="${110*n}" fill="none" stroke="#c9b9a8" stroke-width="4"/>`);
      items.forEach((it,i)=>{ if(i) tag.push(`<path d="M400 ${TOP+60+110*i} H600" stroke="#c9b9a8" stroke-width="3"/>`); tag.push(`<image href="${base+it}" x="420" y="${TOP+60+110*i+8}" width="160" height="94" preserveAspectRatio="xMidYMid meet"/>`); });
      tag.push(`<text class="xl-end" id="xlf" x="500" y="${TOP+46}" text-anchor="middle">${ends[0]}</text><text class="xl-end" id="xlb" x="500" y="${TOP+60+110*n+52}" text-anchor="middle">${ends[1]}</text>`);
    } else {
      const ih=d.ih||230; PIC={k:1}; VH=TOP+ih; const n=items?items.length:d.n, x0=120, x1=880, sw=(x1-x0)/n, base0=TOP+(d.floor||200); SC={vert:false,n};
      const cardH=(top,h)=>`<rect x="${x0-14}" y="${top}" width="${x1-x0+28}" height="${h}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`;   // ONE style, like the questions: the things that are counted sit in a white card that fits them; Front/Back stand outside it (Ahmed 2026-11-18)
      const MI=!!d.mirror, flip=cx=>MI?` transform="translate(${2*cx} 0) scale(-1 1)"`:''; SC.mir=MI;   // Arabic: Front at the right, the pictures face the other way
      if(d.img){ const w=x1-x0, h=Math.round(w*d.h/d.w); tag.push(cardH(base0-h-18,h+36)); tag.push(`<image href="${base+d.img}" x="${x0}" y="${base0-h}" width="${w}" height="${h}" preserveAspectRatio="none"${flip(500)}/>`); }
      else { const mw=Math.min(sw*.82,d.maxw||150), mh=d.maxh||150, sh=d.show==null?n:d.show; tag.push(cardH(base0-mh-18,mh+36)); for(let i=0;i<n;i++){ tag.push(`<g class="xit" data-cx="${x0+sw*(i+.5)}" data-cy="${base0-mh/2}"${i>=sh?' style="opacity:0"':''}><image href="${base+(items?items[i]:d.unit)}" x="${x0+sw*(i+.5)-mw/2}" y="${base0-mh}" width="${mw}" height="${mh}" preserveAspectRatio="xMidYMax meet"${flip(x0+sw*(i+.5))}/></g>`); } }
      VH=Math.max(VH,base0+105); const ly=base0+84;   // Front / Back stand UNDER the white card, at its two ends (like the questions on a phone)
      tag.push(`<text class="xl-end" id="xlf" x="${MI?x1:x0}" y="${ly}" text-anchor="${MI?'end':'start'}">${ends[0]}</text><text class="xl-end" id="xlb" x="${MI?x0:x1}" y="${ly}" text-anchor="${MI?'start':'end'}">${ends[1]}</text>`);
    }
    Leq.innerHTML=''; eqT=[];
    Lbg.innerHTML=tag.join(''); LAB={f:Lbg.querySelector('#xlf'),b:Lbg.querySelector('#xlb')}; }
  /* "Numbers up to 20" (book 7-1): n cubes = a ROW OF TEN (blue) and the ones under it (orange). Picture px: row 1 y=50, row 2 y=170, cube 66 wide, step 80, first x=100. */
  function tensScene(d){ const n=d.n, ih=d.ih||300; PIC={k:1}; TOP=170; VH=TOP+ih; const tag=[];   // no white box: the picture sits straight on the app's page (Ahmed 2026-11-14)
    const sh=d.show==null?n:d.show;   // d.show = how many cubes are there at first; the others are added later by {count} one by one
    const cube=(x,y,c,k)=>`<g class="xcube" data-cx="${x+33}" data-cy="${y+33}"${k>=sh?' style="opacity:0"':''}><rect x="${x}" y="${y}" width="66" height="66" rx="12" fill="${c}" stroke="#1f5f96" stroke-width="4"/><path d="M${x+10} ${y+16} h46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>`;
    for(let i=0;i<Math.min(10,n);i++) tag.push(cube(100+i*80,TOP+50,'#46A8E8',i)); for(let i=0;i<n-10;i++) tag.push(cube(100+i*80,TOP+170,'#FF9A3C',10+i));
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; SC={}; }

  /* "Numbers up to 20" (book 7-1), PLACE VALUE: row 1 = the TENS place (ten blocks = two groups of five, blue), row 2 = the ONES place (orange; the first five are ONE joined block of five like the
     book, then single blocks). d.ones = how many ones, d.show = how many are there at first (the others come with {count}), d.slots = dashed empty ones row (the introduction), d.rtl = Arabic (mirrored).
     Picture px (relative to TOP): tens row y=40..106, ones row y=150..216, cube 66, step 76, first x=130 (labels at the left; Arabic: everything mirrored). */
  function placesScene(d){ PIC={k:1}; TOP=170; VH=TOP+250; const tag=[], R=!!d.rtl, ones=d.ones||0, sh=d.show==null?ones:d.show, X=(x,w)=>R?1000-x-w:x, C=66, ST=74;
    const cx=(i)=>140+i*ST+(i>=5?14:0);
    const cube=(i,y,c,k,on)=>{ const x=X(cx(i),C); return `<g class="xcube" data-cx="${x+C/2}" data-cy="${TOP+y+C/2}"${on?'':' style="opacity:0"'}><rect x="${x}" y="${TOP+y}" width="${C}" height="${C}" rx="12" fill="${c}" stroke="#1f5f96" stroke-width="4"/><path d="M${x+10} ${TOP+y+16} h46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>`; };
    const grp=(a,b,y,col)=>{ const x0=cx(a)-6, x1=cx(b)+C+6, w=x1-x0; return `<rect x="${X(x0,w)}" y="${TOP+y-6}" width="${w}" height="${C+12}" rx="18" fill="none" stroke="${col}" stroke-width="5"/>`; };
    const lab=(t,y)=>`<text x="${R?992:8}" y="${TOP+y+46}" text-anchor="${R?'end':'start'}" style="font:800 ${R?32:40}px var(--f-ui);fill:#fff;stroke:#8a3d00;stroke-width:6px;paint-order:stroke;stroke-linejoin:round">${t}</text>`;
    tag.push(lab(d.tl||'Tens',40), lab(d.ol||'Ones',150));
    for(let i=0;i<10;i++) tag.push(cube(i,40,'#46A8E8',i,true)); tag.push(grp(0,4,40,'#1f5f96'), grp(5,9,40,'#1f5f96'));
    if(d.slots){ const w=cx(8)+C+6-(cx(0)-6); tag.push(`<rect x="${X(cx(0)-6,w)}" y="${TOP+144}" width="${w}" height="${C+12}" rx="18" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>`); }
    for(let i=0;i<ones;i++) tag.push(cube(i,150,'#FF9A3C',i,i<sh));
    if(ones>=5) tag.push(grp(0,4,150,'#B8590A')); if(ones>=10) tag.push(grp(5,9,150,'#B8590A'));
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; SC={}; }

  /* BOND scene (book 7-2 number tree): d.whole / d.a / d.b = a number or "?" (an empty box). {bondset:{k:"w"|"a"|"b", v:"9"}} writes the missing number into its box (orange, with a pop).
     d.rtl (Arabic): the first part is on the RIGHT (the tree is mirrored). Picture px (relative to TOP): whole box centre (500,60), parts at y=230. */
  function bondScene(d){ PIC={k:1}; TOP=170; VH=TOP+330; const tag=[], R=!!d.rtl, bw=130, bh=110;
    const pos={w:[500,60],a:[R?680:320,230],b:[R?320:680,230]}, val={w:d.whole,a:d.a,b:d.b};
    tag.push(`<path d="M500 ${TOP+60+bh/2} L${pos.a[0]} ${TOP+230-bh/2} M500 ${TOP+60+bh/2} L${pos.b[0]} ${TOP+230-bh/2}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`);
    for(const k of ['w','a','b']){ const [x,y]=pos[k], v=val[k], q=v==null||v==='?';
      tag.push(`<g class="xbond" data-bk="${k}" data-bx="${x}" data-by="${TOP+y}"><rect x="${x-bw/2}" y="${TOP+y-bh/2}" width="${bw}" height="${bh}" rx="14" fill="#fff" stroke="#333" stroke-width="6"${q?' stroke-dasharray="14 10"':''}/><text x="${x}" y="${TOP+y+24}" text-anchor="middle" style="font:800 72px var(--f-ui);fill:#2a2a2a">${q?'':v}</text></g>`); }
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; SC={}; }
  async function bondSet(d){ const g=Lbg.querySelector(`[data-bk="${d.k}"]`); if(!g) return; const t=g.querySelector('text'); t.textContent=d.v; t.style.fill='#E8560C'; g.querySelector('rect').removeAttribute('stroke-dasharray');
    const x=+g.dataset.bx, y=+g.dataset.by; await tween(420,p=>{ g.setAttribute('transform',`translate(${x} ${y}) scale(${1+.3*Math.sin(p*Math.PI)}) translate(${-x} ${-y})`); }); g.removeAttribute('transform'); }

  /* SEQ scene (book 7-3 number strips + the two cards to compare): d.seq = numbers or "?" (an empty box), joined by a line (d.plain = separate cards, no line).
     Boxes: width 110, height 100, centre y = 60 (relative to TOP), n boxes spread over the width with step=min(150, 880/n): centre x = 500+(i-(n-1)/2)*step (mirrored with d.rtl). The given numbers sit on grey, the empty ones are dashed.
     {seqset:{i:2, v:"16"}} writes the missing number into box i (orange, with a pop). d.rtl (Arabic book): the first number is at the RIGHT (the strip is mirrored; the number line itself still runs left to right). */
  function seqScene(d){ PIC={k:1}; const n=d.seq.length, few=n<=3, st=Math.min(few?330:190,960/n), bw=st-(few?50:20), bh=Math.min(bw*(few?.9:1),few?240:170), tag=[], R=!!d.rtl, cx=i=>500+(R?-1:1)*(i-(n-1)/2)*st;
    TOP=110; const cy=TOP+bh/2+10; VH=TOP+bh+30;   // the top 110 = the free band under the Try / Warm Up label   // ONE big stage from the first word on (Ahmed 2026-12-21): the boxes/numbers are as large as the width allows and the picture never changes when the question is asked
    if(!d.plain) tag.push(`<path d="M${cx(0)} ${cy} H${cx(n-1)+(R?-1:1)*(bw/2+20)}" stroke="#444" stroke-width="7" stroke-linecap="round"/>`);
    d.seq.forEach((v,i)=>{ const q=v==null||v==='?', x=cx(i);
      tag.push(`<g class="xseq" data-si="${i}" data-sx="${x}" data-sy="${cy}"><rect x="${x-bw/2}" y="${cy-bh/2}" width="${bw}" height="${bh}" rx="14" fill="${q||d.plain?'#fff':'#d9d9d9'}" stroke="#333" stroke-width="7"${q?' stroke-dasharray="16 11"':''}/><text x="${x}" y="${cy+bw*.2}" text-anchor="middle" style="font:800 ${Math.round(bw*(few?.62:.55))}px var(--f-ui);fill:#2a2a2a">${q?'':v}</text></g>`); });
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; SC={seq:1,plain:!!d.plain,vals:d.seq.map(v=>v==null||v==='?'?null:+v)}; }
  async function seqSet(d){ const g=Lbg.querySelector(`[data-si="${d.i}"]`); if(!g) return; const t=g.querySelector('text'); t.textContent=d.v; t.style.fill='#E8560C'; g.querySelector('rect').removeAttribute('stroke-dasharray'); g.querySelector('rect').setAttribute('fill','#d9d9d9');
    const x=+g.dataset.sx, y=+g.dataset.sy; await tween(420,p=>{ g.setAttribute('transform',`translate(${x} ${y}) scale(${1+.3*Math.sin(p*Math.PI)}) translate(${-x} ${-y})`); }); g.removeAttribute('transform'); }
  /* DATA scene (Math 6-1 "Representing data with pictures"): the scattered things AND the table are DRAWN here (no pasted book picture, no white box).
     d.cols=[{k:"strawberry"|"melon"|"orange"|"grape"|"circle"|"triangle"|"square"|"star", n, color}], d.items=[[col,x,y]..] (centres, picture px 0..1000 x 0..780),
     d.tx = left edge of the table, d.tw = its width (Arabic: the table is on the left and the first column is on the right), d.rows (default 10).
     {mark:{col}} marks ONE thing of the group, says its number and colours its box in the table, then the next one - never "count all, then colour all". */
  const ICON={
    strawberry:()=>`<path d="M50 94C20 72 12 42 27 31c9-6 16 0 23 0s14-6 23 0c15 11 7 41-23 63z" fill="#E8352B" stroke="#A8231C" stroke-width="3"/><path d="M28 30l11-12 11 10 11-10 11 12-22 9z" fill="#3A9A2C" stroke="#25701C" stroke-width="3" stroke-linejoin="round"/><g fill="#FFE9A8"><ellipse cx="38" cy="52" rx="2.4" ry="3.4"/><ellipse cx="55" cy="48" rx="2.4" ry="3.4"/><ellipse cx="66" cy="58" rx="2.4" ry="3.4"/><ellipse cx="46" cy="68" rx="2.4" ry="3.4"/><ellipse cx="58" cy="76" rx="2.4" ry="3.4"/></g>`,
    melon:()=>`<circle cx="50" cy="56" r="40" fill="#9BD14B" stroke="#5E9A22" stroke-width="3.5"/><g fill="none" stroke="#D5F08C" stroke-width="3.5" stroke-linecap="round"><path d="M24 38q14 8 12 22t14 20"/><path d="M52 18q-8 16 6 28t6 30"/><path d="M76 38q-14 6-12 18"/><path d="M20 62q12 2 18 12"/></g><path d="M50 16v-10" stroke="#3A8A2C" stroke-width="5" stroke-linecap="round"/>`,
    orange:()=>`<circle cx="50" cy="56" r="38" fill="#FF9A1F" stroke="#C96A06" stroke-width="3.5"/><path d="M50 19c4-12 16-14 24-10-4 10-14 14-24 10z" fill="#3A9A2C" stroke="#25701C" stroke-width="3" stroke-linejoin="round"/><g fill="#E57E0A"><circle cx="38" cy="58" r="1.8"/><circle cx="56" cy="66" r="1.8"/><circle cx="62" cy="50" r="1.8"/></g>`,
    grape:()=>`<g fill="#7A4BB5" stroke="#4E2B82" stroke-width="2.5"><circle cx="30" cy="38" r="12"/><circle cx="52" cy="38" r="12"/><circle cx="72" cy="40" r="12"/><circle cx="40" cy="58" r="12"/><circle cx="62" cy="58" r="12"/><circle cx="51" cy="77" r="12"/></g><g fill="#fff" opacity=".35"><circle cx="26" cy="34" r="3"/><circle cx="48" cy="34" r="3"/><circle cx="36" cy="54" r="3"/></g><path d="M50 26V12q8 0 14-6" fill="none" stroke="#3A8A2C" stroke-width="5" stroke-linecap="round"/>`,
    circle:()=>`<circle cx="50" cy="50" r="34" fill="#1E9BE8" stroke="#333" stroke-width="3.5"/>`,
    triangle:()=>`<path d="M50 14L88 82H12z" fill="#1FA25C" stroke="#333" stroke-width="3.5" stroke-linejoin="round"/>`,
    square:()=>`<rect x="18" y="18" width="64" height="64" rx="3" fill="#E5352B" stroke="#333" stroke-width="3.5"/>`,
    star:()=>`<path d="M50 10l12.5 26.5 29 3.6-21.3 20 5.5 28.7L50 74.6 24.3 88.8l5.5-28.7-21.3-20 29-3.6z" fill="#FFD91A" stroke="#333" stroke-width="3.5" stroke-linejoin="round"/>`};
  const ICONLINE={strawberry:'M50 94C20 72 12 42 27 31c9-6 16 0 23 0s14-6 23 0c15 11 7 41-23 63z',melon:'M50 16a40 40 0 1 0 .1 0z',orange:'M50 18a38 38 0 1 0 .1 0z',grape:'M30 26a12 12 0 1 0 .1 0zM52 26a12 12 0 1 0 .1 0zM72 28a12 12 0 1 0 .1 0zM40 46a12 12 0 1 0 .1 0zM62 46a12 12 0 1 0 .1 0zM51 65a12 12 0 1 0 .1 0z',
    circle:'M50 16a34 34 0 1 0 .1 0z',triangle:'M50 14L88 82H12z',square:'M18 18h64v64H18z',star:'M50 10l12.5 26.5 29 3.6-21.3 20 5.5 28.7L50 74.6 24.3 88.8l5.5-28.7-21.3-20 29-3.6z'};
  const SHAPES={circle:1,triangle:1,square:1,star:1};
  const iconG=(k,x,y,sz,rot,card)=>{ const sc=sz/100, g=mk('g',{transform:`translate(${x} ${y}) rotate(${rot||0}) scale(${sc}) translate(-50 -50)`});
    g.innerHTML=(card?'<rect x="3" y="3" width="94" height="94" rx="10" fill="#fff" stroke="#333" stroke-width="3.5"/>':'')+`<g${card?' transform="translate(10 10) scale(.8)"':''}>${ICON[k]()}</g>`; return g; };
  const iconOutline=(k,x,y,sz,op)=>{ const sc=sz/100, g=mk('g',{transform:`translate(${x} ${y}) scale(${sc}) translate(-50 -50)`,opacity:op});
    g.innerHTML=`<path d="${ICONLINE[k]}" fill="rgba(0,0,0,.05)" stroke="#4a4a4a" stroke-width="4" stroke-linejoin="round"/>`; return g; };   // the hollow box shape: dark line on the white table (Ahmed 2026-11-18)
  let DS=null;
  function dataScene(d){ PIC={k:1}; TOP=0; const R=d.rows||10, tx=d.tx||430, tw=d.tw||550, nc=d.cols.length, cw=tw/nc, hh=84, rh=60, y0=22, rtl=data.lang==='ar'; VH=y0+hh+R*rh+30;
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=''; LAB={}; SC={}; Lact.innerHTML=''; Lring.innerHTML=''; Lbadge.innerHTML=''; badges=[]; rings={};
    const colX=i=>tx+cw*(rtl?nc-1-i:i)+cw/2, cellY=j=>y0+hh+(R-1-j)*rh+rh/2;   // j = 0 is the bottom row: the table is filled from the bottom up
    const g=mk('g'); Lbg.append(g);
    g.append(mk('rect',{x:tx,y:y0,width:tw,height:hh+R*rh,rx:18,fill:'#fff',stroke:'#4a4a4a','stroke-width':4}));
    for(let i=1;i<nc;i++) g.append(mk('path',{d:`M${tx+cw*i} ${y0} V${y0+hh+R*rh}`,stroke:'#4a4a4a','stroke-width':3,opacity:.8}));
    for(let j=0;j<=R;j++) g.append(mk('path',{d:`M${tx} ${y0+hh+j*rh} H${tx+tw}`,stroke:'#4a4a4a','stroke-width':j===0?5:3,opacity:j===0?1:.8}));
    d.cols.forEach((c,i)=>{ g.append(iconG(c.k,colX(i),y0+hh/2,SHAPES[c.k]?72:70,0,!!SHAPES[c.k]));   // the head of a column = the very thing of the picture
      for(let j=0;j<R;j++) g.append(iconOutline(c.k,colX(i),cellY(j),54,.45)); });
    const px=d.px||[20,400]; g.append(mk('rect',{x:px[0],y:y0,width:px[1]-px[0],height:hh+R*rh,rx:18,fill:'#fff',stroke:'#4a4a4a','stroke-width':4}));
    DS={cols:d.cols,colX,cellY,items:[]};
    (d.items||[]).forEach(([c,x,y],n)=>{ const k=d.cols[c].k, e=iconG(k,x,y,SHAPES[k]?84:78,SHAPES[k]?((n*37)%31)-15:0,!!SHAPES[k]); g.append(e); DS.items.push({c,x,y,e}); }); }
  /* the things of a line scene act in sync with the narration: {pop:{a,b,mode}} = things a..b-1 counted from the START end (Arabic: from the right):
     "pop" = a small bounce (no boxes), "out" = they fly out of the picture (taking away), "in" = they come in with a bounce (adding). */
  async function popIt(o){ const els=[...Lbg.querySelectorAll('.xit')], n=els.length, mode=o.mode||'pop'; const L=[]; for(let i=o.a;i<o.b;i++){ const e=els[data.lang==='ar'?n-1-i:i]; if(e) L.push(e); }
    const T=(e,dx,dy,sc,rot)=>{ const cx=+e.dataset.cx, cy=+e.dataset.cy; e.setAttribute('transform',`translate(${dx} ${dy}) rotate(${rot||0} ${cx} ${cy}) translate(${(1-sc)*cx} ${(1-sc)*cy}) scale(${sc})`); };
    await Promise.all(L.map(async(e,k)=>{ await wait(X.fast?0:110*k);
      if(mode==='out'){ const dx=(k%2?1:-1)*(40+Math.random()*60), dy=330; await tween(750,p=>{ T(e,dx*p,dy*p*p,1-.3*p,(k%2?1:-1)*140*p); e.style.opacity=1-Math.max(0,p-.6)/.4; },ease.inout); e.style.opacity=0; }
      else if(mode==='in'){ e.removeAttribute('transform'); e.style.opacity=1; await tween(420,p=>T(e,0,0,.3+.7*ease.back(p)),x=>x); e.removeAttribute('transform'); }
      else await tween(420,p=>T(e,0,-14*Math.sin(p*Math.PI),1+.3*Math.sin(p*Math.PI)),x=>x); }));
    L.forEach(e=>{ if(mode!=='out') e.removeAttribute('transform'); }); }
  async function mark(o){ const cl=DS.cols[o.col], its=DS.items.filter(i=>i.c===o.col); let n=0; clearBadges();
    for(const it of its){ const j=n; n++;
      const rg=mk('circle',{cx:it.x,cy:it.y,r:SHAPES[cl.k]?58:52,class:'xring',stroke:'#fff','stroke-width':7,fill:'none',pathLength:'1'}); rg.style.stroke=COL[cl.color]||cl.color||'#E8443A'; Lring.append(rg);
      const b=mk('g',{class:'xbadge'}); b.innerHTML=`<circle r="19" fill="${COL[cl.color]||cl.color||'#2A7FD8'}" stroke="#fff" stroke-width="5"/><text y="9" text-anchor="middle" style="font-size:26px">${n}</text>`; b.style.opacity=0; Lbadge.append(b); badges.push(b);
      const snd=play((data.nums||{})[n]||null,0); snd.catch(()=>{});
      const fx=it.x+34, fy=it.y-38, tx=DS.colX(o.col), ty=DS.cellY(j);
      const ic=iconG(cl.k,it.x,it.y,SHAPES[cl.k]?84:78,0,false); Lact.append(ic);
      await tween(X.fast?1:320,p=>{ rg.style.strokeDashoffset=1-p; b.style.opacity=Math.min(1,p*2); b.setAttribute('transform',`translate(${fx} ${fy}) scale(${.4+.6*ease.back(p)})`); },x=>x);
      const mv=tween(X.fast?1:520,p=>{ const q=ease.inout(p), k=1-.28*q; ic.setAttribute('transform',`translate(${it.x+(tx-it.x)*q} ${it.y+(ty-it.y)*q-Math.sin(p*Math.PI)*60}) scale(${(SHAPES[cl.k]?84:78)/100*(1-q)+54/100*q}) translate(-50 -50)`); },x=>x);
      await Promise.all([snd,mv,wait(380)]); }
  }
  /* NUMBER LINE (Math 7-3): ticks 0..max with the numbers under them; d.pet = a picture standing on tick d.at; d.arrow='right' draws "Greater" arrow. Picture px: line y=130, tick i at x=50+45*i, label y=190; count pts at y=100. */
  function nlineScene(d){ const mx=d.max||20, ih=d.ih||225, X0=50, ST=900/mx; PIC={k:1}; VH=TOP+ih; SC={};
    const tag=[`<rect x="-9" y="${TOP-9}" width="1018" height="${ih+18}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`, `<path d="M${X0-20} ${TOP+130} H${X0+900+20}" stroke="#444" stroke-width="5" stroke-linecap="round"/>`];
    for(let i=0;i<=mx;i++){ const x=X0+ST*i; tag.push(`<path d="M${x} ${TOP+118} v24" stroke="#444" stroke-width="4"/><text x="${x}" y="${TOP+185}" text-anchor="middle" font-size="27" font-weight="700" fill="#333">${i}</text>`); }
    if(d.arrow){ const r=d.arrow==='right'; tag.push(`<path d="M${r?200:800} ${TOP+50} H${r?800:200}" stroke="#E5352B" stroke-width="7" stroke-linecap="round"/><path d="${r?'M780 '+(TOP+34)+' L808 '+(TOP+50)+' L780 '+(TOP+66):'M220 '+(TOP+34)+' L192 '+(TOP+50)+' L220 '+(TOP+66)}" fill="none" stroke="#E5352B" stroke-width="7" stroke-linecap="round"/>`); }
    if(d.pet!=null&&d.img){ const x=X0+ST*d.pet; tag.push(`<image href="${base+d.img}" x="${x-35}" y="${TOP+15}" width="70" height="72" preserveAspectRatio="xMidYMax meet"/>`); }
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; }
  /* GROUPS scene (Math 7-6, numbers over 20): d.t rows of ten blue cubes on the left, d.o orange ones on the right (picture px: row r y=20+62r, cube 42, step 50, x0=40; ones x=640+58(i%5), y=20+62(i/5), size 46). */
  function groupsScene(d){ const t=d.t, o=d.o||0, ih=Math.max(t,2)*62+40; PIC={k:1}; TOP=170; VH=TOP+ih; SC={};
    const cube=(x,y,z,c)=>`<rect x="${x}" y="${TOP+y}" width="${z}" height="${z}" rx="9" fill="${c}" stroke="#1f5f96" stroke-width="3"/>`;
    const tag=[`<rect x="-9" y="${TOP-9}" width="1018" height="${ih+18}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`];
    for(let r=0;r<t;r++) for(let j=0;j<10;j++) tag.push(cube(40+j*50,20+r*62,42,'#46A8E8'));
    for(let i=0;i<o;i++) tag.push(cube(640+58*(i%5),20+62*Math.floor(i/5),46,'#FF9A3C'));
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; }
  /* CLOCK scene (Math 8-1): face with numbers; d.h = hour, d.half = 1 for half past (long hand on 6). Picture px: centre (500,215), face r 190, short hand 105 (red), long hand 150 (blue). */
  function clockScene(d){ const ih=430, cx=500, cy=215; PIC={k:1}; TOP=170; VH=TOP+ih; SC={};
    const tag=[`<circle cx="${cx}" cy="${TOP+cy}" r="190" fill="#fffdf5" stroke="#444" stroke-width="8"/>`];   // see-through: no white card behind the clock (Ahmed 2026-11-14)
    for(let i=0;i<60;i++){ const a=i*Math.PI/30, r1=i%5?176:164; tag.push(`<path d="M${cx+Math.sin(a)*r1} ${TOP+cy-Math.cos(a)*r1} L${cx+Math.sin(a)*184} ${TOP+cy-Math.cos(a)*184}" stroke="#444" stroke-width="${i%5?2:4}"/>`); }
    for(let i=1;i<=12;i++){ const a=i*Math.PI/6; tag.push(`<text id="xcn${i}" data-x="${cx+Math.sin(a)*135}" data-y="${TOP+cy-Math.cos(a)*135+13}" x="${cx+Math.sin(a)*135}" y="${TOP+cy-Math.cos(a)*135+13}" text-anchor="middle" font-size="38" font-weight="700" fill="#333">${i}</text>`); }
    const ha=((d.h%12)+(d.half?.5:0))*Math.PI/6, ma=d.half?Math.PI:0;
    tag.push(`<path id="xchl" d="M${cx} ${TOP+cy} L${cx+Math.sin(ma)*150} ${TOP+cy-Math.cos(ma)*150}" stroke="#1E6FD0" stroke-width="10" stroke-linecap="round"/>`);
    tag.push(`<path id="xchs" d="M${cx} ${TOP+cy} L${cx+Math.sin(ha)*105} ${TOP+cy-Math.cos(ha)*105}" stroke="#E5352B" stroke-width="15" stroke-linecap="round"/><circle cx="${cx}" cy="${TOP+cy}" r="12" fill="#333"/>`);
    Leq.innerHTML=''; eqT=[]; Lbg.innerHTML=tag.join(''); LAB={}; SC={clock:{h:d.h,half:d.half?1:0}}; }
  function scene(name,actors,d){
    root.classList.toggle('xclockl',name==='clock'); TOP=(name==='free'&&d&&d.top!=null)?d.top:170;
    const tall=name==='pic'&&d&&d.w&&d.h/d.w>1.1; if(tall) TOP=20; root.classList.toggle('xtall',!!tall);   // a tall picture (a table): no empty band above it, the picture zone gets the height, the caption sits under it (Ahmed 2026-11-14) IT={}; if(d&&d.wide!==undefined) root.classList.toggle('xwide',!!d.wide);
    if(name==='pic'&&d&&d.img){ const k=1000/d.w, ih=Math.round(d.h*k); PIC={k}; VH=TOP+ih; PICD={href:base+d.img,ih};
      Lbg.innerHTML=`<defs><clipPath id="xpc"><rect x="0" y="${TOP}" width="1000" height="${ih}" rx="22"/></clipPath></defs>
        ${d.frame===false?'':`<rect x="-9" y="${TOP-9}" width="1018" height="${ih+18}" rx="30" fill="#fff" style="filter:drop-shadow(0 6px 8px rgba(90,52,24,.3))"/>`}
        <image href="${base+d.img}" x="0" y="${TOP}" width="1000" height="${ih}" preserveAspectRatio="none" ${d.frame===false?'':'clip-path="url(#xpc)"'}/>`; }
    else if(name==='line'&&d){ lineScene(d); }
    else if(name==='tens'&&d){ tensScene(d); }
    else if(name==='places'&&d){ placesScene(d); }
    else if(name==='bond'&&d){ bondScene(d); }
    else if(name==='seq'&&d){ seqScene(d); }
    else if(name==='data'&&d){ dataScene(d); }
    else if(name==='nline'&&d){ nlineScene(d); }
    else if(name==='groups'&&d){ groupsScene(d); }
    else if(name==='clock'&&d){ clockScene(d); }
    else if(name==='free'&&d){ freeScene(d); }
    else { PIC=null; VH=H; Lbg.innerHTML=SCENES[name]||''; }
    line.innerHTML=''; cap.classList.remove('built'); fit();
    Lact.innerHTML=''; Lfx.innerHTML=''; Lring.innerHTML=''; Lbadge.innerHTML=''; A={}; rings={}; badges=[];
    for(const id in actors||{}){ const d=actors[id]; const g=mk('g',{class:'xa xa-'+d.kind}); g.innerHTML=(ART[d.kind]||ART.bird)(col(d.color));
      const a={id,g,kind:d.kind,hx:d.x,hy:d.y,x:d.x,y:d.y,s:1,face:d.face||1}; g.style.opacity=0; A[id]=a; setT(a); Lact.append(g); }
  }
  const ids=v=>[].concat(v||[]).filter(i=>A[i]);
  async function enter(list,from,gap){
    await Promise.all(ids(list).map(async(id,k)=>{ const a=A[id]; await wait((gap==null?260:gap)*k);
      const fx=from?from[0]:(a.hx<W/2?-120:W+120), fy=from?from[1]:a.hy-(a.kind==='fish'?0:140); a.x=fx; a.y=fy; a.g.style.opacity=1; setT(a);
      a.g.classList.add('moving'); const swim=a.kind==='fish';
      await tween(1500,p=>{ a.x=fx+(a.hx-fx)*p; a.y=fy+(a.hy-fy)*p-(swim?Math.sin(p*Math.PI*3)*10:Math.sin(p*Math.PI)*70); setT(a); },ease.out);
      a.g.classList.remove('moving'); a.x=a.hx; a.y=a.hy;
      await tween(240,p=>{ a.s=1+.12*Math.sin(p*Math.PI); setT(a); }); }));
  }
  async function leave(list,to,gap){
    await Promise.all(ids(list).map(async(id,k)=>{ const a=A[id]; await wait((gap==null?200:gap)*k); const fx=a.x,fy=a.y,tx=to?to[0]:W+140,ty=to?to[1]:fy-260;
      a.g.classList.add('moving'); await tween(1300,p=>{ a.x=fx+(tx-fx)*p; a.y=fy+(ty-fy)*p; a.g.style.opacity=1-Math.max(0,p-.6)/.4; setT(a); },ease.inout); a.g.classList.remove('moving'); }));
  }
  function clearBadges(){ badges.forEach(b=>b.remove()); badges=[]; }
  const cubeAt=(x,y)=>[...Lbg.querySelectorAll('.xcube')].find(c=>Math.abs(c.dataset.cx-x)<30&&Math.abs(TOP+(+y)-c.dataset.cy)<30);
  const cubeT=(c,x,y,sc,rot)=>c.setAttribute('transform',`translate(${x} ${y}) rotate(${rot||0} ${+c.dataset.cx} ${+c.dataset.cy}) translate(${(1-sc)*c.dataset.cx} ${(1-sc)*c.dataset.cy}) scale(${sc})`);
  /* tens scene: a counted cube that was not there yet pops in (adding: the count runs on 11, 12, 13…); with out:true it FLIES OUT of the picture (taking away) */
  async function cubeFx(pt,b,out){ const c=cubeAt(pt[0],pt[1]); if(!c) return; const hid=c.style.opacity==='0';
    if(out){ const dx=(+c.dataset.cx<500?-1:1)*(160+Math.random()*120), dy=-(+c.dataset.cy)-160;
      await tween(900,p=>{ cubeT(c,dx*p,dy*p*p+(-60*Math.sin(p*Math.PI)),1-.35*p,(dx<0?-1:1)*160*p); c.style.opacity=1-Math.max(0,p-.55)/.45; if(b) b.style.opacity=1-p; },ease.inout); c.style.display='none'; if(b) b.style.opacity=0; }
    else if(hid){ c.style.opacity=1; await tween(320,p=>cubeT(c,0,0,.3+.7*ease.back(p)),x=>x); c.removeAttribute('transform'); } }
  async function count(list,start,color,pts,keep,rr,out){
    if(!keep) clearBadges(); let n=(start||1)-1;
    if(pts){ for(const pt of pts){ n++; const [x,y]=P(pt[0],pt[1]);   // things drawn in a book picture: the number appears on each one
      const b=mk('g',{class:'xbadge'}); const R=rr||26; b.innerHTML=`<circle r="${R}" fill="${col(color||'#2A7FD8')}" stroke="#fff" stroke-width="${R>20?5:3}"/><text y="${Math.round(R*.42)}" text-anchor="middle" ${R<26?`style="font-size:${Math.round(R*1.3)}px"`:''}>${n}</text>`;
      b.style.opacity=0; Lbadge.append(b); badges.push(b);
      const snd=play((data.nums||{})[n]||null,0); snd.catch(()=>{});
      await tween(320,p=>{ b.style.opacity=Math.min(1,p*2); b.setAttribute('transform',`translate(${x} ${y}) scale(${.4+.6*ease.back(p)})`); },x=>x);
      const fx=PIC?cubeFx(pt,b,out):null; await Promise.all([snd,wait(450),fx]); } return; }
    for(const id of ids(list)){ n++; const a=A[id];
      const b=mk('g',{class:'xbadge',transform:`translate(${a.hx} ${a.hy-(a.kind==='fish'?52:62)})`}); b.innerHTML=`<circle r="26" fill="${col(color||'#2A7FD8')}" stroke="#fff" stroke-width="5"/><text y="11" text-anchor="middle">${n}</text>`;
      b.style.opacity=0; Lbadge.append(b); badges.push(b);
      const snd=play((data.nums||{})[n]?((data.nums||{})[n]):null,0); snd.catch(()=>{});
      await tween(320,p=>{ b.style.opacity=Math.min(1,p*2); b.setAttribute('transform',`translate(${a.hx} ${a.hy-(a.kind==='fish'?52:62)}) scale(${.4+.6*ease.back(p)})`); a.s=1+.22*Math.sin(p*Math.PI); setT(a); },x=>x);
      await Promise.all([snd,wait(380)]); }
  }
  function bbox(list){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; ids(list).forEach(id=>{ const a=A[id]; x0=Math.min(x0,a.hx-52); x1=Math.max(x1,a.hx+52); y0=Math.min(y0,a.hy-44); y1=Math.max(y1,a.hy+44); }); return {x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2}; }
  async function ring(list,color,id,box,pts,r){
    if(pts){ r=r||40; const q=pts.map(t=>P(t[0],t[1])), rr=(PIC?PIC.k:1)*r, g=mk('g'); Lring.append(g);   // one ring round EACH thing (things of two groups mix in a picture)
      const ps=q.map(([x,y])=>{ const e=mk('path',{d:`M${x-rr} ${y} a${rr} ${rr} 0 1 1 ${2*rr} 3 a${rr} ${rr} 0 1 1 ${-2*rr} -3`,class:'xring',stroke:col(color),pathLength:'1'}); g.append(e); return e; });
      const xs=q.map(t=>t[0]), ys=q.map(t=>t[1]), b={x0:Math.min(...xs)-rr,x1:Math.max(...xs)+rr,y0:Math.min(...ys)-rr,y1:Math.max(...ys)+rr}; b.cx=(b.x0+b.x1)/2; b.cy=(b.y0+b.y1)/2;
      rings[id||('r'+Object.keys(rings).length)]={el:g,b}; await tween(700,v=>ps.forEach(e=>e.style.strokeDashoffset=1-v)); return; }
    let b; if(box){ const [x0,y0]=P(box[0],box[1]), [x1,y1]=P(box[2],box[3]); b={x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2}; } else b=bbox(list);
    const rx=(b.x1-b.x0)/2+16, ry=(b.y1-b.y0)/2+20;
    const p=mk('path',{d:`M${b.cx-rx} ${b.cy} a${rx} ${ry} 0 1 1 ${2*rx} 4 a${rx} ${ry} 0 1 1 ${-2*rx} -4`,class:'xring',stroke:col(color),pathLength:'1'});
    Lring.append(p); rings[id||('r'+Object.keys(rings).length)]={el:p,b}; await tween(700,q=>{ p.style.strokeDashoffset=1-q; });
  }
  // the child taps the right part of a book picture (e.g. "Which picture shows 5 + 3?"): wrong = red frame flashes, right = green frame
  function pick(o){
    const g=X.gen, bx=o.boxes.map(b=>{ const [x0,y0]=P(b[0],b[1]), [x1,y1]=P(b[2],b[3]); return {x0,y0,x1,y1}; });
    const frame=(b,c)=>{ const r=mk('rect',{x:b.x0-8,y:b.y0-8,width:b.x1-b.x0+16,height:b.y1-b.y0+16,rx:18,fill:'none',stroke:col(c),'stroke-width':10}); Lring.append(r); return r; };
    if(X.fast){ frame(bx[o.answer],'green'); return Promise.resolve(); }
    return new Promise((res,rej)=>{ X.rejAsk=rej;
      bx.forEach((b,i)=>{ const h=mk('rect',{x:b.x0,y:b.y0,width:b.x1-b.x0,height:b.y1-b.y0,fill:'#fff','fill-opacity':'0.01',class:'xhit'}); Lfx.append(h);
        h.addEventListener('click',()=>{ if(g!==X.gen) return;
          if(i!==o.answer){ if(opt.wrong) opt.wrong(); const r=frame(b,'red'); setTimeout(()=>r.remove(),800); return; }
          X.rejAsk=null; Lfx.innerHTML=''; frame(b,'green'); setTimeout(()=>{ if(g===X.gen) res(); },700); }); }); }).then(()=>live(g));
  }
  // things that GO AWAY in a book picture (subtraction): each one is crossed out, one after another
  async function cross(pts,r,color){ r=r||40; const g=mk('g'); Lring.append(g); const rr=(PIC?PIC.k:1)*r;
    for(const t of pts||[]){ const [x,y]=P(t[0],t[1]); const c=mk('circle',{cx:x,cy:y,r:rr,fill:'rgba(255,255,255,.5)'}); c.style.opacity=0;
      const e=mk('path',{d:`M${x-rr*.75} ${y-rr*.75} L${x+rr*.75} ${y+rr*.75}`,class:'xring xcross',stroke:col(color||'red'),pathLength:'1'}); g.append(c,e);
      await tween(420,v=>{ c.style.opacity=v; e.style.strokeDashoffset=1-v; }); } }
  // "What is the difference?": each thing of one group is joined by a line to one thing of the other group, one pair after another;
  // the ones with no partner are the difference. pairs = [[[x,y],[x,y]],..] picture px; r = the line stops this far from each centre
  async function link(pairs,color,r,id){ const g=mk('g'); Lring.append(g); const rr=(PIC?PIC.k:1)*(r||0); const xs=[], ys=[];
    for(const [a,b] of pairs||[]){ let [x0,y0]=P(a[0],a[1]), [x1,y1]=P(b[0],b[1]); const L=Math.hypot(x1-x0,y1-y0)||1, ux=(x1-x0)/L, uy=(y1-y0)/L;
      x0+=ux*rr; y0+=uy*rr; x1-=ux*rr; y1-=uy*rr; xs.push(x0,x1); ys.push(y0,y1);
      const e=mk('path',{d:`M${x0} ${y0} L${x1} ${y1}`,class:'xring xlink',stroke:col(color||'blue'),pathLength:'1'}); g.append(e);
      if(typeof blip==='function'&&!X.fast) blip(520+xs.length*20,.04); await tween(X.fast?1:380,v=>{ e.style.strokeDashoffset=1-v; }); }
    const b={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}; b.cx=(b.x0+b.x1)/2; b.cy=(b.y0+b.y1)/2; rings[id||'link']={el:g,b}; }
  async function hold(n,on,color){ if(X.fast) return; clearBadges(); const r=rings[on]; const x=r?r.b.cx:W/2, y=r?r.b.y0-34:H/2;
    const b=mk('g',{class:'xbadge xhold'}); b.innerHTML=`<circle r="36" fill="${col(color||'#2A7FD8')}" stroke="#fff" stroke-width="6"/><text y="15" text-anchor="middle">${n}</text>`;
    b.style.opacity=0; Lbadge.append(b); badges.push(b); const snd=play((data.nums||{})[n]||null,0); snd.catch(()=>{});
    await tween(380,p=>{ b.style.opacity=Math.min(1,p*2); b.setAttribute('transform',`translate(${x} ${y}) scale(${.4+.6*ease.back(p)})`); },x=>x); await Promise.all([snd,wait(500)]); }
  function unring(id){ (id==='all'?Object.keys(rings):[].concat(id)).forEach(k=>{ if(rings[k]){ rings[k].el.remove(); delete rings[k]; } }); }
  /* number sentence on the sky */
  function eq(cells,state){
    Leq.innerHTML=''; const n=cells.length, step=118, x0=W/2-(n-1)*step/2;
    const rtl=data.lang==='ar'; /* Arabic: first number on the right, result on the left */
    eqT=cells.map((c,i)=>{ const px=x0+(rtl?n-1-i:i)*step, op=/[+=−-]/.test(c); const g=mk('g',{class:'xeq'+(op?' op':''),transform:`translate(${px} 92)`});
      g.innerHTML=op?`<text y="26" text-anchor="middle">${c}</text>`:`<rect x="-52" y="-56" width="104" height="112" rx="24"/><text y="28" text-anchor="middle">${c}</text>`;
      Leq.append(g); return {g,c,x:px,op}; });
    eqState(state||'show');
  }
  /* HEAD: the calculation to do, written LARGE at the top before it is explained ("17 - 3 ="); {head:{t:[..],slots:n}} then {head:{t:["14"],more:true}} writes the answer in its place.
     Arabic: first number on the right. Positions are fixed by slots, so nothing moves when the answer arrives. (Ahmed 2026-11-14) */
  let HT=[], HS=1;
  async function head(o){ const rtl=data.lang==='ar'; if(o.slots) HS=o.slots; else if(!o.more) HS=o.t.length; const n=HS, step=130, x0=W/2-(n-1)*step/2; if(!o.more){ HT=[]; Leq.innerHTML=''; eqT=[]; }
    const fresh=o.t.map(c=>{ const i=HT.length, px=x0+(rtl?n-1-i:i)*step, g=mk('g',{class:'xhead',transform:`translate(${px} 128)`}); g.innerHTML=`<text text-anchor="middle">${c}</text>`; g.style.opacity=0; Leq.append(g); HT.push(g); return g; });
    await tween(450,p=>fresh.forEach(g=>g.style.opacity=p)); }
  function eqState(state){ eqT.forEach(t=>{ t.g.classList.remove('lit'); t.g.style.removeProperty('--xc'); t.g.classList.toggle('dim',state==='dim'); if(!t.op&&state==='dim') t.g.querySelector('text').textContent='?'; else t.g.querySelector('text').textContent=t.c; }); }
  async function lit(i,color,value){ const t=eqT[i]; if(!t) return; t.g.classList.remove('dim'); if(value!=null) t.c=String(value); t.g.querySelector('text').textContent=t.c;
    if(!t.op&&color){ t.g.classList.add('lit'); t.g.style.setProperty('--xc',col(color)); }   // a pulse (no colour) keeps the tile as it is
    await tween(380,p=>{ t.g.setAttribute('transform',`translate(${t.x} 92) scale(${1+.25*Math.sin(p*Math.PI)})`); }); }
  async function fly(v,from,to,color){
    const r=rings[from], t=eqT[to]; if(!t) return; const sx=r?r.b.cx:W/2, sy=r?r.b.y0-40:H/2;
    const f=mk('g',{class:'xfly'}); f.innerHTML=`<circle r="40" fill="${col(color)}" stroke="#fff" stroke-width="6"/><text y="17" text-anchor="middle">${v}</text>`; Lfx.append(f);
    await tween(900,p=>{ const x=sx+(t.x-sx)*p, y=sy+(92-sy)*p-Math.sin(p*Math.PI)*60; f.setAttribute('transform',`translate(${x} ${y}) scale(${1+.3*Math.sin(p*Math.PI)})`); },ease.inout);
    f.remove(); await lit(to,color,v);
  }
  async function cheer(){ if(X.fast) return;
    const stars=[...Array(16)].map((_,k)=>{ const s=mk('path',{d:'M0-22 6-7 22-6 9 4 13 20 0 11-13 20-9 4-22-6-6-7Z',fill:['#FFC928','#FF8A1F','#E8457A','#2E8FEA'][k%4],stroke:'#fff','stroke-width':3}); Lfx.append(s);
      return {s,x:80+Math.random()*840,y:-30-Math.random()*120,r:Math.random()*360,v:.5+Math.random()*.5}; });
    await tween(1500,p=>stars.forEach(o=>o.s.setAttribute('transform',`translate(${o.x} ${o.y+p*700*o.v}) rotate(${o.r+p*300})`)),x=>x).finally(()=>stars.forEach(o=>o.s.remove()));
  }
  /* SEQ answer templates (Ahmed 2026-12-21; shared with the Exercise "numline"/"nlorder"/"bigger" look): ONE picture from the head to the answer.
     plain pair (compare)  : the two cards ARE the choices - tap the asked one (the numbers are never shown twice).
     strip with empty boxes: DRAG the number card from the tray (o.options) into the box it belongs to (the box = the one whose number is o.answer); a tap on a right card also fills it. */
  const seqShake=el=>{ el.classList.remove('no'); void el.getBoundingClientRect(); el.classList.add('no'); if(opt.wrong) opt.wrong(); };
  const seqVal=(vals,i)=>{ const k=vals.map((v,j)=>v==null?-1:j).filter(j=>j>=0); if(k.length<2) return null; const a=k[0], b=k[k.length-1]; return vals[a]+(vals[b]-vals[a])/(b-a)*(i-a); };
  function seqFill(c,v){ const t=c.querySelector('text'); t.textContent=v; t.style.fill='#E8560C'; const r=c.querySelector('rect'); r.removeAttribute('stroke-dasharray'); r.setAttribute('fill','#d9d9d9'); }
  function seqAsk(o,g){
    const cards=[...Lbg.querySelectorAll('.xseq')], txt=c=>c.querySelector('text').textContent;
    return new Promise((res,rej)=>{ X.rejAsk=rej;
      const done=async()=>{ try{ await lit(o.to,o.color,o.answer); cap.classList.remove('asking'); askRow.innerHTML=''; cards.forEach(c=>c.classList.remove('xseqpick')); res(); }catch(e){ rej(e); } };
      if(SC.plain){ cards.forEach(c=>{ c.classList.add('xseqpick'); c.addEventListener('click',()=>{ if(g!==X.gen||c.classList.contains('yes')) return; if(txt(c)!==String(o.answer)) return seqShake(c); c.classList.add('yes'); done(); }); }); return; }
      const blanks=cards.filter(c=>c.querySelector('rect').hasAttribute('stroke-dasharray')), target=blanks.find(c=>seqVal(SC.vals,+c.dataset.si)===+o.answer)||blanks[0];
      target.classList.add('xseqpick'); let over=false;
      o.options.forEach(v=>{ const b=hel('button','xpl-opt xtray',String(v)); const put=()=>{ if(over) return; over=true; seqFill(target,String(v)); b.classList.add('used','yes'); askRow.querySelectorAll('button').forEach(x=>x.disabled=true); done(); };
        b.addEventListener('click',()=>{ if(g!==X.gen||over) return; if(String(v)!==String(o.answer)) return seqShake(b); put(); });
        if(typeof cardDrag==='function') cardDrag(b,String(v),()=>blanks,t=>{ if(g!==X.gen||over) return; if(t===target&&String(v)===String(o.answer)) put(); else seqShake(b); },()=>g===X.gen&&!over);
        askRow.append(b); }); });
  }
  /* put the cards in order: the cards stay on the stage; the child DRAGS (or taps) each one into its place in the row of boxes under it (o.chunks = the right order) */
  function seqOrder(o,g){
    const ch=o.chunks, cards=[...Lbg.querySelectorAll('.xseq')], txt=c=>c.querySelector('text').textContent; askRow.innerHTML=''; cap.classList.add('asking');
    const row=hel('div','xslots'); if(data.lang==='ar') row.dir='rtl'; const slots=ch.map(()=>{ const s=hel('div','xslot'); row.append(s); return s; }); askRow.append(row);
    return new Promise((res,rej)=>{ X.rejAsk=rej; let n=0;
      const place=(c,s)=>{ s.textContent=txt(c); s.classList.add('got'); c.classList.add('used'); c.classList.remove('xseqpick'); if(typeof blip==='function') blip(560+n*60,.05); n++;
        if(n===ch.length){ X.rejAsk=null; setTimeout(()=>{ if(g!==X.gen) return; askRow.innerHTML=''; cap.classList.remove('asking'); res(); },900); } };
      cards.forEach(c=>{ c.classList.add('xseqpick'); const v=txt(c);
        c.addEventListener('click',()=>{ if(g!==X.gen||c.classList.contains('used')) return; const i=slots.findIndex((s,k)=>ch[k]===v&&!s.classList.contains('got')); if(i<0) return seqShake(c); const first=slots.findIndex(s=>!s.classList.contains('got')); if(i!==first) return seqShake(c); place(c,slots[i]); });
        if(typeof cardDrag==='function') cardDrag(c,v,()=>slots.filter(s=>!s.classList.contains('got')),s=>{ if(g!==X.gen||c.classList.contains('used')) return; const i=slots.indexOf(s); if(ch[i]===v) place(c,s); else seqShake(c); },()=>g===X.gen); });
    }).then(()=>live(g));
  }
  function ask(o){
    const g=X.gen; askRow.innerHTML=''; cap.classList.add('asking');
    if(X.fast){ cap.classList.remove('asking'); return lit(o.to,o.color,o.answer); }
    if(SC&&SC.seq) return seqAsk(o,g);   // number strips / two cards to compare: the cards themselves are the answer places (no second row of the same numbers)
    return new Promise((res,rej)=>{
      o.options.forEach(v=>{ const b=/\D/.test(String(v))?xChip(v,'xans'):hel('button','xpl-opt',String(v)); b.addEventListener('click',async()=>{
        if(g!==X.gen) return; if(v!==o.answer){ b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if(opt.wrong) opt.wrong(); return; }
        b.classList.add('yes'); askRow.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{ await lit(o.to,o.color,o.answer); cap.classList.remove('asking'); askRow.innerHTML=''; res(); }catch(e){ rej(e); } }); askRow.append(b); });
      X.rejAsk=rej;
    });
  }
  /* SHADE (Math 1-1 "colour the same number of things"): a row of empty circles; the child taps exactly o.n of them (one tap more = shake; tap a coloured one to take it back). o.slots = circles (10). */
  function circles(o){
    /* o.rows = [{n, icon?}]: SEVERAL things to colour on ONE page (a scene + table rows: icon + 10 circles; or side-by-side blocks o.block = 2x5 circles). Done when every row has exactly its n coloured. */
    const g=X.gen; askRow.innerHTML=''; cap.classList.add('asking'); const slots=o.slots||10, rows=o.rows||[{n:o.n}], wrap=hel('div','xcrows'+(o.block?' xblock':'')); if(data.lang==='ar') wrap.dir='rtl';
    if(X.fast){ cap.classList.remove('asking'); return Promise.resolve(); }
    return new Promise(res=>{ X.rejAsk=()=>{}; const left=new Set(rows.map((_,i)=>i));
      rows.forEach((r,ri)=>{ const item=hel('div','xcrow'), row=hel('div','qmcirc xcirc'); if(data.lang==='ar') row.dir='rtl';
        const on=()=>row.querySelectorAll('.qcirc.on').length;
        if(r.icon){ const im=new Image(); im.alt=''; im.className='xcicon'; im.src=/^(data:|https?:|\/)/.test(r.icon)?r.icon:base+r.icon; item.append(im); }
        for(let k=0;k<slots;k++){ const b=hel('button','qcirc'); b.addEventListener('click',()=>{ if(g!==X.gen) return;
          if(b.classList.contains('on')){ b.classList.remove('on'); return; }
          if(on()>=r.n){ b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if(opt.wrong) opt.wrong(); return; }
          b.classList.add('on'); if(typeof blip==='function') blip(520+on()*40,.05);
          if(on()===r.n){ row.querySelectorAll('button').forEach(x=>x.disabled=true); left.delete(ri); if(!left.size) setTimeout(()=>{ cap.classList.remove('asking'); askRow.innerHTML=''; res(); },700); } }); row.append(b); }
        item.append(row); wrap.append(item); });
      askRow.append(wrap); });
  }
  /* the child WRITES the number sentence: a dash under each place, the app keypad 0-9 + − = (Marwa 2026-11-03; same as the Exercise model mwrite) */
  function write(o){
    const g=X.gen; cap.classList.add('built'); const wd=qxWordEl(o.text,null,false,data.lang!=='ar'); wd.classList.add('xwrite');   // Arabic: the sentence is written from the RIGHT (first number at the right), like the exercise (Ahmed 2026-11-18)
    line.append(wd,' ');
    const all=()=>wd.querySelectorAll('.lt.hid').forEach(l=>{ l.classList.remove('hid'); l.classList.add('got'); });
    if(X.fast){ all(); return Promise.resolve(); }
    askRow.innerHTML=''; cap.classList.add('asking'); const pad=hel('div','qmpad mwkeys xkeys'); askRow.append(pad);
    const cur=()=>{ wd.querySelectorAll('.lt').forEach(x=>x.classList.remove('cur')); const n=qxNext(wd); if(n) n.classList.add('cur'); }; cur();
    return new Promise((res,rej)=>{ X.rejAsk=rej;
      [...(o.keys||'1234567890+\u2212=')].forEach(k=>{ const b=qChBtn(k); b.classList.add('qmn'); b.dataset.v=k;
        b.addEventListener('click',()=>{ if(g!==X.gen) return; const n=qxNext(wd); if(!n) return;
          if(k===(window.arDigitsBack?arDigitsBack(n.textContent):n.textContent)){ qxReveal(wd); if(typeof blip==='function') blip(560+wd.querySelectorAll('.lt.got').length*40,.05); cur();
            if(qxDone(wd)){ X.rejAsk=null; wd.querySelectorAll('.lt').forEach(x=>x.classList.remove('cur')); askRow.innerHTML=''; cap.classList.remove('asking'); res(); } }
          else { n.classList.add('bad'); setTimeout(()=>n.classList.remove('bad'),500); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if(opt.wrong) opt.wrong(); } });
        pad.append(b); }); }).then(()=>live(g));
  }
  /* the story sentence is built under the picture, piece by piece (the same chips as the "order" question) */
  function words(t,color,card,big){ cap.classList.add('built'); const out=[];
    if(card){ const sp=hel('span','xtw xcard'+(big?' xbig':'')); sp.textContent=t; line.append(sp,' '); out.push(sp); return out; }   // the answer + its word in one card
    String(t).split(/\s+/).filter(Boolean).forEach(w=>{ const sp=hel('span','xtw'+(big?' xbig':'')); sp.textContent=w; if(color){ sp.style.setProperty('--xc',col(color)); sp.classList.add('xcol'); } line.append(sp,' '); out.push(sp); });
    return out; }
  async function add(t,color,card,big,pop){ const ws=words(t,color,card,big); ws.forEach(w=>w.style.opacity=0);
    if(pop){ ws.forEach(w=>w.classList.add('xeq')); fitCap(); const gap=pop===true?460:+pop;   // the number sentence: LARGER, each number / sign pops up while it is said (Ahmed 2026-11-18)
      for(const w of ws){ w.style.opacity=1; w.classList.add('xpop'); await wait(gap); } return; }
    fitCap();   // big = a part of the number sentence, written LARGE under the picture as it is said
    await tween(350,p=>ws.forEach(w=>w.style.opacity=p)); }
  /* the child builds the story: the pieces lie mixed under the line; tap them in order (the next piece is taken, any other one shakes and stays) */
  function order(o){
    const g=X.gen, ch=o.chunks, cols=o.colors||[], snd=o.audios||[];
    const put=k=>{ const ws=words(ch[k],cols[k]); if(/[.?!]$/.test(ch[k])&&k<ch.length-1&&/^[A-Z]/.test(ch[k+1])) line.append(hel('br')); return ws; };   // a chosen piece is WRITTEN on the line like normal text
    if(X.fast){ ch.forEach((_,k)=>put(k)); return Promise.resolve(); }
    if(SC&&SC.seq&&SC.plain) return seqOrder(o,g);   // cards on the stage -> drag each into its place
    askRow.innerHTML=''; cap.classList.add('asking','built');
    let mix=ch.map((_,k)=>k); for(let t=0;t<30;t++){ mix.sort(()=>Math.random()-.5); if(mix.some((v,k)=>v!==k)) break; }
    return new Promise((res,rej)=>{ let next=0; X.rejAsk=rej;
      mix.forEach(k=>{ const b=xChip(ch[k]); askRow.append(b);
        b.addEventListener('click',()=>{ if(g!==X.gen||b.classList.contains('used')) return;
          if(ch[k]!==ch[next]){ b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if(opt.wrong) opt.wrong(); return; }   // same text (e.g. "are" twice) = either piece is right
          const n=next; b.classList.add('used'); const ws=put(n); next++; if(opt.stop) opt.stop(); if(snd[n]) Promise.resolve(opt.play&&opt.play(base+snd[n])).catch(()=>{});
          ws.forEach(w=>w.animate&&w.animate([{opacity:0},{opacity:1}],{duration:300}));
          if(next===ch.length){ X.rejAsk=null; setTimeout(()=>{ if(g!==X.gen) return; askRow.innerHTML=''; cap.classList.remove('asking'); res(); },900); } }); if(typeof chipDrag==='function') chipDrag(b,line,()=>g===X.gen); });
    }).then(()=>live(g));
  }
  /* where does counting start? a big arrow in the top band from the Front end (or the Back end) of the line; that end's word lights up */
  async function dir(side,color){ Leq.innerHTML=''; eqT=[]; const c=col(color||'orange'), fr=side!=='back';
    if(SC.vert){ if(LAB.f){ LAB.f.classList.toggle('on',fr); LAB.b.classList.toggle('on',!fr); }
      const ya=TOP+SC.y0+(fr?14:SC.ch*SC.n-14), yb=TOP+SC.y0+(fr?SC.ch*SC.n-14:14), x=SC.ax, g=mk('g'); Leq.append(g);
      const p=mk('path',{d:`M${x} ${ya} L${x} ${yb}`,class:'xring xdir',stroke:c,pathLength:'1'}); p.style.strokeWidth='14px'; g.append(p);
      const h=mk('path',{d:`M${x-28} ${yb+(fr?-34:34)} L${x} ${yb} L${x+28} ${yb+(fr?-34:34)}`,class:'xring xdir',stroke:c,pathLength:'1'}); h.style.strokeDashoffset=1; h.style.strokeWidth='14px'; h.style.strokeLinejoin='round'; g.append(h);
      g.append(mk('circle',{cx:x,cy:ya,r:20,fill:c,stroke:'#fff','stroke-width':6,class:'xdirdot'}));
      await tween(X.fast?1:1300,v=>{ p.style.strokeDashoffset=1-v; }); await tween(X.fast?1:260,v=>{ h.style.strokeDashoffset=1-v; }); return; }
    const xa=(fr!==!!SC.mir)?150:850, xb=(fr!==!!SC.mir)?850:150, y=92;   // (mirrored line: the Front end is at the right)
    if(LAB.f){ LAB.f.classList.toggle('on',fr); LAB.b.classList.toggle('on',!fr); }
    const g=mk('g'); Leq.append(g);
    const p=mk('path',{d:`M${xa} ${y} L${xb} ${y}`,class:'xring xdir',stroke:c,'stroke-width':14,pathLength:'1','stroke-linecap':'round'}); p.style.strokeWidth='14px'; g.append(p);
    const h=mk('path',{d:`M${xb+(xb>xa?-34:34)} ${y-28} L${xb} ${y} L${xb+(xb>xa?-34:34)} ${y+28}`,class:'xring xdir',stroke:c,'stroke-width':14,pathLength:'1','stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}); h.style.strokeDashoffset=1; h.style.strokeWidth='14px'; g.append(h);
    const dot=mk('circle',{cx:xa,cy:y,r:20,fill:c,stroke:'#fff','stroke-width':6,class:'xdirdot'}); g.append(dot);
    await tween(X.fast?1:1300,v=>{ p.style.strokeDashoffset=1-v; }); await tween(X.fast?1:260,v=>{ h.style.strokeDashoffset=1-v; }); }
  /* a rounded rectangle is DRAWN round a part of the line (the book's orange frame): box in picture px */
  async function frame(o){ const [x0,y0]=P(o.box[0],o.box[1]), [x1,y1]=P(o.box[2],o.box[3]), r=Math.min(26,(y1-y0)/3);
    const pth=mk('path',{d:`M${x0+r} ${y0} H${x1-r} A${r} ${r} 0 0 1 ${x1} ${y0+r} V${y1-r} A${r} ${r} 0 0 1 ${x1-r} ${y1} H${x0+r} A${r} ${r} 0 0 1 ${x0} ${y1-r} V${y0+r} A${r} ${r} 0 0 1 ${x0+r} ${y0} Z`,class:'xring',stroke:col(o.color||'orange'),'stroke-width':9,fill:'none',pathLength:'1'});
    pth.style.strokeWidth='9px'; Lring.append(pth); rings[o.id||('f'+Object.keys(rings).length)]={el:pth,b:{x0,y0,x1,y1,cx:(x0+x1)/2,cy:(y0+y1)/2}}; await tween(X.fast?1:800,v=>{ pth.style.strokeDashoffset=1-v; }); }
  /* "color from the bottom up" (book 6-1): a piece of the book picture (o.src = [x0,y0,x1,y1] picture px, e.g. one strawberry) is copied into each cell of o.cells = [[x0,y0,x1,y1]..]
     one after another, in the order given (data lists the bottom cell first) */
  async function stamp(o){ const k=PIC?PIC.k:1, sr=(o.src||[0,0,1,1]).map(v=>v*k);
    for(const c of o.cells){ const [x0,y0]=P(c[0],c[1]), [x1,y1]=P(c[2],c[3]);
      let sv;
      if(o.shape){ const cx=(x0+x1)/2, cy=(y0+y1)/2, r=Math.min(x1-x0,y1-y0)*.38, F={circle:'#1E9BE8',triangle:'#1FA25C',square:'#E5352B',star:'#FFD91A'}[o.shape]||'#888';
        const d={circle:`M${cx-r} ${cy} a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0Z`, triangle:`M${cx} ${cy-r} L${cx+r*1.1} ${cy+r*.85} L${cx-r*1.1} ${cy+r*.85}Z`, square:`M${cx-r*.9} ${cy-r*.9} h${r*1.8} v${r*1.8} h${-r*1.8}Z`,
          star:`M${cx} ${cy-r*1.1} L${cx+r*.3} ${cy-r*.35} L${cx+r*1.1} ${cy-r*.3} L${cx+r*.5} ${cy+r*.25} L${cx+r*.7} ${cy+r*1.0} L${cx} ${cy+r*.55} L${cx-r*.7} ${cy+r*1.0} L${cx-r*.5} ${cy+r*.25} L${cx-r*1.1} ${cy-r*.3} L${cx-r*.3} ${cy-r*.35}Z`}[o.shape];
        sv=mk('path',{d,fill:F,stroke:'#333','stroke-width':3,'stroke-linejoin':'round'}); }
      else { sv=mk('svg',{x:x0,y:y0,width:x1-x0,height:y1-y0,viewBox:`${sr[0]} ${sr[1]} ${sr[2]-sr[0]} ${sr[3]-sr[1]}`,preserveAspectRatio:'xMidYMid meet',overflow:'hidden'});
        sv.append(mk('image',{href:PICD.href,x:0,y:0,width:1000,height:PICD.ih,preserveAspectRatio:'none'})); } sv.style.opacity=0; sv.style.overflow='hidden'; Lring.append(sv);
      if(typeof blip==='function'&&!X.fast) blip(600,.04); await tween(X.fast?1:300,v=>{ sv.style.opacity=v; }); } }
  /* clock hand "pop" (no boxes): the hand itself swells and the number it points to pops, twice. which = 'short' | 'long' | 'both' */
  async function hand(which){ const c=SC&&SC.clock; if(!c) return; const set=[]; const hs=which==='long'?[]:[c.h%12||12], ln=c.half?6:12;
    if(which!=='long'){ if(c.half) hs.push(c.h%12+1>12?1:(c.h%12)+1); }
    const nums=[]; if(which!=='long') hs.forEach(i=>nums.push(i)); if(which!=='short') nums.push(ln);
    const hands=[]; if(which!=='long') hands.push([Lbg.querySelector('#xchs'),15]); if(which!=='short') hands.push([Lbg.querySelector('#xchl'),10]);
    const ts=nums.map(i=>Lbg.querySelector('#xcn'+i)).filter(Boolean);
    await tween(X.fast?1:1500,v=>{ const k=Math.sin(Math.min(1,v)*Math.PI*2); const g=Math.max(0,k);
      hands.forEach(([e,w])=>{ if(e) e.setAttribute('stroke-width',w*(1+.9*g)); });
      ts.forEach(t=>{ const x=+t.dataset.x,y=+t.dataset.y-13, z=1+.55*g; t.setAttribute('transform',`translate(${x} ${y}) scale(${z}) translate(${-x} ${-y})`); });
      if(v>=1){ hands.forEach(([e,w])=>e&&e.setAttribute('stroke-width',w)); ts.forEach(t=>t.removeAttribute('transform')); } }); }
  /* SPLIT = the book's number tree (7-5 "Keep 10, then ..."): {split:{n:"11", a:"10", b:"1"}} writes n, draws two branches and the two parts under it (the ten green, the rest orange; Arabic: the ten is on the RIGHT like the book).
     {note:"Keep 10, then add 1 and 4"} = the book's dotted note box beside the tree. Both are written in the caption line, never over the picture. */
  async function split(o){ cap.classList.add('built'); const R=data.lang==='ar';
    const t=hel('span','xsplit'); if(R) t.dir='rtl';
    t.innerHTML=`<span class="xs-top xs-c">${o.n}</span><svg class="xs-br" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 L20 36 M50 0 L80 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg><span class="xs-parts"><span class="xs-c xs-a">${o.a}</span><span class="xs-c xs-b">${o.b}</span></span>`;
    t.style.opacity=0; line.append(t,' '); fitCap(); await tween(420,p=>t.style.opacity=p); }
  async function note(txt){ cap.classList.add('built'); const n=hel('span','xnote'); n.textContent=txt; n.style.opacity=0; line.append(n,' '); fitCap(); await tween(350,p=>n.style.opacity=p); }
  /* EXPR = the book's way of calculating three or more numbers (9-1, 9-2, 9-3): the WHOLE sum is written ONCE on one line; {expr:["8","− 1","− 2"]} (more later: {expr:{add:["= 5"]}});
     {brace:{a:0,b:1,r:"7"}} puts a bracket under tokens a..b with their result written under it (r:"?" = an empty box the child fills, then {brace:{fill:"7"}}). Each new bracket sits one row lower (never repeated stacked sums). */
  let EX=null;
  async function expr(o){ cap.classList.add('built'); if(Array.isArray(o)) o={t:o};
    if(o.t){ const e=hel('span','xexpr'); if(data.lang==='ar') e.dir='rtl'; e.dataset.lv='0'; EX=e; e.style.opacity=0;
      o.t.forEach(t=>{ const c=hel('span','xs-c xe-t'); c.textContent=t; e.append(c); });
      (o.more||[]).concat(['= 00']).forEach(t=>{ const c=hel('span','xs-c xe-ph'); c.textContent=t; e.append(c); });   // hidden places for what comes later, so the line is sized once and never moves
      line.append(e,' '); let k=1.05; while(k>.5&&e.offsetWidth>line.clientWidth-6){ k-=.05; e.style.setProperty('--xek',k.toFixed(2)); } fitCap(); await tween(380,p=>e.style.opacity=p); return; }
    if(!EX) return; const cs=(o.add||[]).map(t=>{ const c=EX.querySelector('.xe-ph'); if(!c) return null; c.textContent=t; c.classList.remove('xe-ph'); c.classList.add('xe-t'); c.style.opacity=0; return c; }).filter(Boolean); await tween(320,p=>cs.forEach(c=>c.style.opacity=p)); }
  async function brace(o){ if(!EX) return; const e=EX;
    if(o.fill!=null){ const r=[...e.querySelectorAll('.xe-r.xe-q')].pop(); if(!r) return; r.textContent=o.fill; r.classList.remove('xe-q'); await tween(300,p=>r.style.transform=`scale(${1+.25*Math.sin(p*Math.PI)})`); r.style.transform=''; return; }
    const t=[...e.querySelectorAll('.xe-t')], A=t[o.a], B=t[o.b]; if(!A||!B) return; const lv=+e.dataset.lv; e.dataset.lv=lv+1;
    const x0=Math.min(A.offsetLeft,B.offsetLeft), x1=Math.max(A.offsetLeft+A.offsetWidth,B.offsetLeft+B.offsetWidth), top=t[0].offsetTop+t[0].offsetHeight+lv*2.15*parseFloat(getComputedStyle(e).fontSize);
    const br=hel('span','xe-br'); br.style.cssText=`left:${x0}px;width:${x1-x0}px;top:${top}px`; const r=hel('span','xs-c xe-r'+(o.r==='?'?' xe-q':'')); r.textContent=o.r==='?'?'?':o.r; r.style.cssText=`left:${(x0+x1)/2}px;top:${top+.5*parseFloat(getComputedStyle(e).fontSize)}px`;
    br.style.opacity=0; r.style.opacity=0; e.append(br,r); e.style.paddingBottom=(lv+1)*2.15+'em'; fitCap(); await tween(420,p=>{ br.style.opacity=p; r.style.opacity=p; }); }
  async function act(d){
    if(d.scene) return scene(d.scene,d.actors,d);
    if(d.move) return move(d.move,d.ms);
    if(d.eat) return eat(d);
    if(d.guide) return guide(d.guide);
    if(d.dir) return dir(d.dir,d.color);
    if(d.hand) return hand(d.hand);
    if(d.frame) return frame(d.frame);
    if(d.stamp) return stamp(d.stamp);
    if(d.enter) return enter(d.enter,d.from,d.gap);
    if(d.leave) return leave(d.leave,d.to,d.gap);
    if(d.pop) return popIt(d.pop);
    if(d.mark) return mark(d.mark);
    if(d.count) return count(d.count,d.start,d.color,d.pts,d.keep,d.r,d.out);
    if(d.hold) return hold(d.hold,d.on,d.color);
    if(d.ring) return ring(d.ring,d.color,d.id,d.box,d.pts,d.r);
    if(d.expr) return expr(d.expr);
    if(d.brace) return brace(d.brace);
    if(d.split) return split(d.split);
    if(d.note!=null) return note(d.note);
    if(d.add!=null) return add(d.add,d.color,d.card,d.big,d.pop);
    if(d.line) return d.line==='break'?line.append(hel('br')):(line.innerHTML='',cap.classList.remove('built'));
    if(d.unring) return unring(d.unring);
    if(d.cross) return cross(d.pts,d.r,d.color);
    if(d.link) return link(d.link,d.color,d.r,d.id);
    if(d.pick) return pick(d.pick);
    if(d.badges===false) return clearBadges();
    if(d.head) return head(d.head);
    if(d.eq) return eq(d.eq,d.state);
    if(d.eqState) return eqState(d.eqState);
    if(d.lit!=null) return lit(d.lit,d.color,d.value);
    if(d.pulse!=null) return lit(d.pulse);
    if(d.fly!=null) return fly(d.fly,d.from,d.to,d.color);
    if(d.ask) return ask(d.ask);
    if(d.circles) return circles(d.circles);
    if(d.write) return write(d.write);
    if(d.order) return order(d.order);
    if(d.bondset) return bondSet(d.bondset);
    if(d.seqset) return seqSet(d.seqset);
    if(d.res) return resBox(d.res);
    if(d.reveal) return reveal(d.reveal);
    if(d.cheer) return cheer();
    if(d.wait) return wait(d.wait);
  }
  /* the writing zone never overflows: if the text is too long for the (now bigger) letters, they shrink step by step until it fits */
  /* the book's ANSWER BOX under the number sentence (Ahmed 2026-12-21, Warm Up "Write the number of hidden blocks"): an empty square appears on its own line, then the result is written into it (d.res = "10") */
  async function resBox(v){ cap.classList.add('built'); line.append(hel('br')); const b=hel('span','xtw xresbox'); line.append(b); fitCap(); await wait(500); b.textContent=v; b.classList.add('xpop'); fitCap(); await wait(400); }
  function fitCap(){ cap.style.removeProperty('--xk'); let k=1; while(k>.45&&cap.scrollHeight>cap.clientHeight+2){ k-=.07; cap.style.setProperty('--xk',k.toFixed(2)); } }
  async function beat(b){
    if(b.say!=null){ capT.textContent=data.caption===false?'':b.say; cap.classList.toggle('empty',data.caption===false||!b.say); fitCap(); }   // caption:false = the spoken words are NOT written, only important things (Ahmed 2026-11-12)
    const voice=b.say?play(b.audio,sayMs(b.say)):Promise.resolve();
    if(b.hl&&!X.fast){ const ws=[...line.querySelectorAll('.xtw')].slice(-b.hl.length), t0=X.vt;   // the LAST words on the line = the sentence being re-read
      b.hl.forEach(([a,e],i)=>{ const w=ws[i]; if(!w) return; X.jobs.push({at:t0+a*1000,fn:()=>w.classList.add('reading')},{at:t0+e*1000+60,fn:()=>w.classList.remove('reading')}); }); }
    let motion=Promise.resolve(); for(const d of b.do||[]) motion=motion.then(()=>X.fast||!(d.after||d.mark||d.count||d.ask||d.order||d.pick||d.hold||d.write)?act(d):voice.then(()=>act(d)));
    // actions run one after another inside a beat, while the line is said; {after:true} = wait for the line first.
    // Anything with its own sound (counting, a question) always waits for the line, so two voices never talk together.
    await Promise.all([voice,motion]); await wait(b.gap!=null?b.gap:750);
  }

  /* ---------- steps (= the lesson's pages: the app's dots move between them) ---------- */
  const steps=data.steps||[];
  function halt(){ X.gen++; X.jobs=[]; if(X.playing){ X.playing=false; if(opt.stop) opt.stop(); if(opt.onState) opt.onState(false); }
    if(X.rejAsk){ const r=X.rejAsk; X.rejAsk=null; r(STOP); } askRow.innerHTML=''; cap.classList.remove('asking'); Lfx.innerHTML=''; }
  // a Try / Warm Up step is ONE new exercise: it starts on a clean board (no picture and no sentence left from the step before) unless it brings its own scene.
  // (Ahmed 2026-12-04: "Try 1 + 2 + 3" was written under the 5,3,2 dogs and under the earlier equations: a pile nobody could follow.)
  const FRESH=/^(Try|Warm Up|المحاولة|استعدوا|استعد|تمهيد|جرّب|جرب)(?=[:\s\d]|$)/;
  function fresh(k){ const st=steps[k]; if(k>0&&st&&FRESH.test(String(st.name||''))&&!JSON.stringify(st.beats||[]).includes('"scene"')){ scene('tree',{}); Leq.innerHTML=''; eqT=[]; line.innerHTML=''; cap.classList.remove('built'); } }
  async function rebuild(i){ X.fast=true; scene('tree',{}); Leq.innerHTML=''; eqT=[];   // a step opened directly: earlier steps are laid out at once, silently
    try{ for(let k=0;k<i;k++){ fresh(k); for(const b of steps[k].beats||[]) await beat(b); } fresh(i); } finally{ X.fast=false; } }
  // show step i as it is when it starts (nothing plays)
  // "Try" / "Warm Up" label sign at the top corner of the stage, taken from the step name (Ahmed 2026-11-18)
  const kindEl=hel('div','xkind'); kindEl.hidden=true; stageEl.append(kindEl);
  // math: every explanation step without Try / Warm Up gets the orange Point label ("نشير ونتعلم"), the book's colours (Ahmed 2026-12-03)
  function setKind(i){ const n=String((steps[i]&&steps[i].name)||''); const m=/^(Try|Warm Up|المحاولة|استعدوا|استعد|تمهيد|جرّب|جرب)(?=[:\s\d]|$)/.exec(n), ar=data.lang==='ar'||/[\u0600-\u06FF]/.test(n)||document.getElementById('lesson').classList.contains('ar');
    const sk=steps[i]&&steps[i].kind, k=(sk==='learn'||sk==='warm'||sk==='try')?sk:(m?(/^(Try|المحاولة|جرّب|جرب)$/.test(m[1])?'try':'warm'):(/^math/.test(document.documentElement.dataset.subj||'')?'learn':''));
    kindEl.hidden=!k; kindEl.dataset.kind=k; kindEl.textContent=k?({try:ar?'وقت المحاولة':'Try',warm:ar?'استعدوا':'Warm Up',learn:ar?'نشير ونتعلم':'Point'})[k]:''; }
  async function show(i){ halt(); X.step=i; await rebuild(i); setKind(i); const b=(steps[i].beats||[])[0]; capT.textContent=data.caption===false?'':(b&&b.say||''); }
  // play step i from its start; onDone when its last line ended
  async function play1(i){
    halt(); const g=X.gen; X.step=i; X.playing=true; setKind(i); if(opt.onState) opt.onState(true);
    try{ await rebuild(i); live(g); const bs=steps[i].beats||[]; for(let j=0;j<bs.length;j++){ if(opt.onBeat) opt.onBeat(i,j/bs.length); await beat(bs[j]); } live(g);
      X.playing=false; if(opt.onState) opt.onState(false); if(opt.onDone) opt.onDone(i);
    }catch(e){ if(e!==STOP) console.error(e); }
  }
  // phone held upright: the scene's sides are empty sky/grass, so show its middle bigger
  function fit(){ root.classList.toggle('xseq',!!(SC&&SC.seq)); root.classList.toggle('xar',!!PIC&&!root.classList.contains('xwide')&&!root.classList.contains('xtall')); root.style.setProperty('--xar',(1000/VH).toFixed(4)); const r=stageEl.getBoundingClientRect(); if(!r.height) return; svg.setAttribute('viewBox',PIC||r.width/r.height>=1.2?`0 0 ${W} ${VH}`:`185 0 630 ${H}`); }
  if(window.ResizeObserver) new ResizeObserver(fit).observe(stageEl); fit();
  return { play:play1, show, stop:halt, playing:()=>X.playing };
}
window.Explainer={mount};
})();

/* the Lesson tab of an "explain" lesson (LT.explain in lesson.js) */
const xp={done:{}};
function showExplain(){
  $('#lesson').classList.remove('story');
  const host=el('div','scene xhost'); stage.append(host);
  const off=+(LESSON.explain&&LESSON.explain.skip)||0, i=rd.page-1-off, np=nPages(), done=xp.done[LESSON.id]=xp.done[LESSON.id]||{};   // explain.skip = pages before the first slide that are another layout (the Math table page)
  const rail=on=>{ if(!host.isConnected||tab!=='read') return; listenRail({on,label:'Read',stop:()=>{ rd.auto=false; rd.slideAuto=false; x.stop(); },play:()=>{ rd.auto=true; rd.slideAuto=true; x.play(rd.page-1); }}); };
  if(typeof vStop==='function') vStop();
  const x=Explainer.mount(host,LESSON.explain,{base:LESSON.base,play:u=>{ if(typeof vStop==='function') vStop(); return playFile(u); },stop:()=>{ if(typeof vStop==='function') vStop(); },wrong:()=>{ if(typeof tone==='function') tone(170,'square',.06,.18); },onState:rail,
    onBeat:(k,f)=>{ if(host.isConnected&&tab==='read') carFrac((k+off+f)/np); },
    onDone:k=>{ done[k]=1; carFrac((k+off+1)/np); if(Object.keys(done).length>=np-off) award(LESSON.id,'read');
      if(rd.auto!==false&&rd.page<np) rd.autoT=setTimeout(()=>{ if(tab==='read'&&host.isConnected) readGo(1,true); },900); }});
  carFrac((i+off)/np); rail(false); if(typeof bookTag==='function') bookTag();
  window.explainStop=()=>{ try{ x.stop(); }catch(e){} };   // core.js stopVoice: leaving the lesson/tab stops the explain animation and its queued clips
  rd.auto=rd.slideAuto!==false; x.play(i);   // a new page always starts by itself; after the child's own slide move it reads that page only (no automatic slide on)
}
;
/* ===== js/nahw.js ===== */
/* NAHW — ONE template for the animated grammar (النحو) lessons of the Arabic subject (layout "nahw"). Not a video: the app draws and moves it, so a lesson is DATA only.
   lesson.json: "layout":"nahw", "pages" = number of steps (the app's dots), "nahw":{ "steps":[ step ] }  — each step = one page, plays by itself, then goes on.
   step = { name, text, board, pic?, beats:[ {words:[from,to], audio?, ms?, do:[actions]} ] }
     timeline:[{t:seconds, do:[actions]}] + audio + end (seconds): the slide is ONE recording and every action starts at its second of it (use this for a spoken explanation; beats = the older way, each beat its own sound)
     board.visible / pic.visible: true = there from the start (the example is written first); beat.text = the sentence of that beat (replaces the last)
     data.captions:true = also write the spoken sentence under/beside the board (off by default); beat.text = the spoken sentence (kept as the audio's text)
     text   the rule sentence as the book/teacher wrote it (always shown whole, big; the words of the beat being said light up, later ones are faded)
     board  {kind:"tiles", cells:[{id, b:"ص", m:"َ"}]}      each letter in its own tile (b = the letter, m = its mark)      OR
            {kind:"word",  cells:[{id, t:"حِ"}]}             a whole written word, letters joined (spans never change shape, only colour)
     board  {kind:"scene", words:[{id,t}], spots:{id:{x,y}}} + pic {src}: written words on top, a picture below; spots = points of the picture (in %) that arrows / labels point at
     pic    {src, w?}  a picture shown above the board (e.g. the horse)
   unlit:"all" / untag:"all" clear everything drawn on the letters.
   Actions (in a beat, all start together; after:ms on any action = start later):
     {add:[ids], from:"right"|"top"|"pop"}   tiles / word letters appear one after the other
     {lit:id, color}  {unlit:id}              the letter is coloured   (colours: blue, green, red, orange)
     {tag:id, text, color, up?}   (up:true = above the letter, else under it)  {untag:id|"all"}   a label under the letter ("حرف المد")
     {arrow:id, dir:"down"|"up", color}      an arrow pointing at the letter (removed by untag)   {title:text}  small lesson title at the top   tag lift:true = the label sits further away (room for an arrow)
     {show:groupId}  {hide:true}  {text:"...",color}      (kind "stage") a group of drawn children pops in (replaces the last one) / all go / a written example line under them
     {pulse:id}                               the letter / its mark bounces
     {sukoon:id}                              a sukoon mark tries to sit on the letter; it is refused (red ✕) and goes away
     {pic:true}                               the picture pops in
   audio = file under the lesson folder (an Arabic recording not made yet is silent: the beat takes the time it needs: ms, else 380 ms per word).
   Star (award 'read') when every page was played. */
(function(){
'use strict';
const STOP={stop:1};
const COL={blue:'#2E8FEA',green:'#3A9A2C',red:'#E8443A',orange:'#FF8A1F'};
const col=c=>COL[c]||c||COL.blue;
const LIGHT={blue:'#8FD3FF',green:'#B8F25C',red:'#FF8A80',orange:'#FFE04D'};   // a lit letter written on the coloured page: a bright colour
const hel=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };
const an=(e,kf,o)=>{ try{ return e.animate(kf,{duration:450,easing:'ease',fill:'both',...o}).finished.catch(()=>{}); }catch(x){ return Promise.resolve(); } };
const BOUNCE='cubic-bezier(.3,1.5,.5,1)';

/* our own drawn characters for kind "stage" (a boy and a girl, the same style, any number of copies) */
const OL='#6B2E0C';
const CHAR={
  boy:`<svg viewBox="0 0 100 170"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M38 112 L36 150 M62 112 L64 150" stroke="#35507A" stroke-width="13" fill="none"/><path d="M28 156 H44 V164 H26Z M56 156 H72 V164 H74 H56Z" fill="#C0392B"/>
    <path d="M30 74 Q50 66 70 74 L74 118 H26Z" fill="#2E8FEA"/><path d="M30 78 L16 108 M70 78 L84 108" stroke="#2E8FEA" stroke-width="12" fill="none"/><circle cx="15" cy="111" r="7" fill="#F7C59F"/><circle cx="85" cy="111" r="7" fill="#F7C59F"/>
    <circle cx="50" cy="42" r="27" fill="#F7C59F"/><path d="M23 40 Q22 14 50 14 Q78 14 77 40 Q64 28 50 30 Q36 28 23 40Z" fill="#4A3426"/></g>
    <circle cx="40" cy="46" r="3.4" fill="#222"/><circle cx="60" cy="46" r="3.4" fill="#222"/><path d="M41 58 Q50 66 59 58" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="33" cy="54" r="4" fill="#F29C9C" opacity=".7"/><circle cx="67" cy="54" r="4" fill="#F29C9C" opacity=".7"/></svg>`,
  girl:`<svg viewBox="0 0 100 170"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M40 116 L38 150 M60 116 L62 150" stroke="#F7C59F" stroke-width="9" fill="none"/><path d="M28 156 H44 V164 H26Z M56 156 H72 V164 H74 H56Z" fill="#8E3B6B"/>
    <path d="M30 74 Q50 66 70 74 L80 124 H20Z" fill="#E8457A"/><path d="M31 78 L17 106 M69 78 L83 106" stroke="#F7C59F" stroke-width="9" fill="none"/>
    <path d="M20 34 Q18 8 50 8 Q82 8 80 34 L84 76 Q76 82 72 70 L28 70 Q24 82 16 76Z" fill="#6B3A1E"/>
    <circle cx="50" cy="42" r="26" fill="#F7C59F"/><path d="M25 38 Q26 16 50 16 Q74 16 75 38 Q60 26 50 30 Q40 26 25 38Z" fill="#6B3A1E"/>
    <path d="M62 14 L78 8 L74 24Z M62 14 L56 4 L74 24Z" fill="#FFC928"/></g>
    <circle cx="41" cy="46" r="3.4" fill="#222"/><circle cx="59" cy="46" r="3.4" fill="#222"/><path d="M42 57 Q50 64 58 57" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="53" r="4" fill="#F29C9C" opacity=".7"/><circle cx="66" cy="53" r="4" fill="#F29C9C" opacity=".7"/></svg>`
};
function mount(root,data,opt){
  opt=opt||{}; const base=opt.base||''; let gen=0;
  root.classList.add('nh'); root.innerHTML='';
  const board=hel('div','nh-board'), cap=hel('div','nh-cap'), capT=hel('p','nh-capt'); capT.dir='rtl'; cap.append(capT);
  root.append(board); if(data.captions) root.append(cap); else root.classList.add('solo');   // default: the spoken words are NOT written, only the animation shows (Ahmed 2026-11-09)
  const live=g=>{ if(g!==gen||!root.isConnected) throw STOP; };
  const wait=(ms,g)=>new Promise(r=>setTimeout(r,ms)).then(()=>live(g));
  const say=async(a,g)=>{ if(!a||!opt.play) return; try{ await opt.play(base+a); }catch(e){} live(g); };

  async function beat(S,B,ctx,g){
    if(B.text){ ctx.setText(B.text); }   // a beat can bring its own sentence (one slide: the sentence is replaced as the explanation goes on)
    const words=ctx.words; const [w0,w1]=B.words||[0,words.length];
    words.forEach((w,k)=>{ w.classList.toggle('now',k>=w0&&k<w1); w.classList.toggle('past',k<w0); w.classList.toggle('next',k>=w1); });
    const est=B.ms||Math.max(900,(w1-w0)*380);
    const jobs=[ say(B.audio,g), wait(est,g) ];
    for(const a of (B.do||[])) jobs.push(act(a,ctx,g));
    await Promise.all(jobs); live(g); await wait(300,g);
  }
  const cell=(ctx,id)=>ctx.cells[id];
  const rectIn=e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight});   // layout position (not the moving one): the board is the offset parent
  async function act(a,ctx,g){
    if(a.after) await wait(a.after,g);
    if(a.add){ for(const id of a.add){ const c=cell(ctx,id); if(!c) continue; c.classList.remove('hid');
        const from=a.from||'pop', kf=from==='right'?[{opacity:0,transform:'translateX(55cqw) scale(.8)'},{opacity:1,transform:'none'}]:from==='top'?[{opacity:0,transform:'translateY(-30cqh)'},{opacity:1,transform:'none'}]:[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}];
        if(ctx.kind==='word'){ c.style.opacity=1; await wait(260,g); } else await an(c,kf,{duration:650,easing:BOUNCE}); live(g); } return; }
    if(a.lit){ const c=cell(ctx,a.lit); if(c){ c.style.setProperty('--xc',col(a.color)); c.style.setProperty('--xl',LIGHT[a.color]||'#FFE98A'); c.classList.add('lit'); } return; }
    if(a.unlit){ (a.unlit==='all'?Object.values(ctx.cells):[cell(ctx,a.unlit)]).forEach(c=>c&&c.classList.remove('lit')); return; }
    if(a.tag){ const c=cell(ctx,a.tag); if(!c) return; const r=rectIn(c), t=hel('div','nh-tag'); t.textContent=a.text; t.style.setProperty('--xc',col(a.color)); t.dataset.for=a.tag;
      t.style.left=(r.x+r.w/2)+'px'; if(a.lift) t.classList.add('lift'); const lf=a.lift?ctx.board.clientHeight*.13:0; if(a.up){ t.classList.add('up'); t.style.top=(r.y+r.h*.22-lf)+'px'; } else t.style.top=(r.y+r.h*.85+lf)+'px'; (c.offsetParent||ctx.board).append(t); ctx.tags.push(t);
      await an(t,[{opacity:0,transform:'translate(-50%,var(--ty,0%)) scale(.6)'},{opacity:1,transform:'translate(-50%,var(--ty,0%)) scale(1)'}],{duration:450,easing:BOUNCE}); return; }
    if(a.show){ const gr=ctx.groups[a.show]; if(!gr) return; Object.values(ctx.groups).forEach(o=>{ if(o!==gr){ o.getAnimations().forEach(x=>x.cancel()); o.classList.add('hid'); } }); gr.classList.remove('hid'); await an(gr,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:BOUNCE}); return; }
    if(a.hide){ Object.values(ctx.groups||{}).forEach(o=>{ o.getAnimations().forEach(x=>x.cancel()); o.classList.add('hid'); }); return; }
    if(a.text!==undefined){ ctx.line.textContent=a.text; ctx.line.style.setProperty('--xc',col(a.color)); if(a.text) await an(ctx.line,[{opacity:0,transform:'translateY(.6rem)'},{opacity:1,transform:'none'}],{duration:450}); return; }
    if(a.title){ const t=hel('div','nh-title'); t.textContent=a.title; ctx.board.append(t); await an(t,[{opacity:0,transform:'translate(-50%,-1rem)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:500}); return; }
    if(a.arrow){ const c=cell(ctx,a.arrow); if(!c) return; const r=rectIn(c), up=a.dir==='up', k=col(a.color), A=hel('div','nh-arrow'+(up?' up':''));
      A.innerHTML=`<svg viewBox="0 0 40 70"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 V62 M6 46 L20 62 L34 46" stroke="${k}" stroke-width="8"/></g></svg>`;
      A.dataset.for=a.arrow; A.style.left=(r.x+r.w/2)+'px'; A.style.top=(up?r.y+r.h*.82:r.y+r.h*.24)+'px'; (c.offsetParent||ctx.board).append(A); ctx.tags.push(A);
      await an(A,[{opacity:0,transform:'translate(-50%,'+(up?'':'-100%')+') translateY('+(up?'2rem':'-2rem')+')'},{opacity:1,transform:'translate(-50%,'+(up?'':'-100%')+')'}],{duration:500,easing:BOUNCE});
      const rot=up?'rotate(180deg) ':''; an(A.firstChild,[{transform:rot+'translateY(0)'},{transform:rot+'translateY(.5rem)'},{transform:rot+'translateY(0)'}],{duration:700,iterations:4}); return; }
    if(a.untag){ ctx.tags=ctx.tags.filter(t=>{ if(a.untag==='all'||t.dataset.for===a.untag){ t.remove(); return false; } return true; }); return; }
    if(a.pulse){ const c=cell(ctx,a.pulse); if(c) await an(c,[{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:500,easing:BOUNCE}); return; }
    if(a.pic){ if(ctx.pic){ ctx.pic.classList.remove('hid'); await an(ctx.pic,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:600,easing:BOUNCE}); } return; }
    if(a.sukoon){ const c=cell(ctx,a.sukoon); if(!c) return; const r=rectIn(c), s=hel('div','nh-suk'), x=hel('div','nh-x','✕');
      s.style.left=(r.x+r.w/2)+'px'; s.style.top=(r.y+r.h*.25)+'px'; x.style.left=(r.x+r.w/2)+'px'; x.style.top=(r.y+r.h/2)+'px'; ctx.board.append(s,x); x.style.opacity=0;
      await an(s,[{opacity:0,transform:'translate(-50%,-90%) scale(.5)'},{opacity:1,transform:'translate(-50%,-60%) scale(1)'}],{duration:450}); live(g);
      await an(s,[{transform:'translate(-50%,-60%)'},{transform:'translate(-50%,10%)'},{transform:'translate(-50%,-60%)'}],{duration:450,easing:'ease-in-out'}); live(g);
      await Promise.all([an(x,[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:350,easing:BOUNCE}),an(c,[{transform:'translateX(0)'},{transform:'translateX(-.5rem)'},{transform:'translateX(.5rem)'},{transform:'translateX(-.35rem)'},{transform:'none'}],{duration:450})]); live(g);
      await wait(550,g); await Promise.all([an(s,[{opacity:1},{opacity:0,transform:'translate(-50%,-140%)'}],{duration:400}),an(x,[{opacity:1},{opacity:0}],{duration:400})]); s.remove(); x.remove(); return; }
  }

  async function play(i,done){
    const g=++gen, S=data.steps[i]; board.innerHTML=''; capT.textContent='';
    const ctx={kind:S.board.kind,cells:{},tags:[],words:[],board};
    // kind "scene": a row of written words (board.words) + a picture (S.pic) with named spots (board.spots {id:{x,y} in % of the picture}) that arrows / labels point at
    if(S.board.kind==='stage'){   // written words on top + a stage where groups of drawn children appear one at a time (board.groups {id:["boy","girl",..]}) and a line of written text under it
      board.classList.add('scene'); const row=hel('div','nh-row word scene-words'); board.append(row);
      (S.board.words||[]).forEach(c=>{ const e=hel('span','nh-wl'); e.textContent=c.t; e.style.opacity=0; ctx.cells[c.id]=e; row.append(e); });
      const st=hel('div','nh-stage'), ln=hel('div','nh-line'); ctx.groups={};
      Object.entries(S.board.groups||{}).forEach(([id,list])=>{ const g=hel('div','nh-grp hid'); list.forEach(k=>{ const c=hel('div','nh-kid'); c.innerHTML=CHAR[k]; g.append(c); }); g.style.setProperty('--n',list.length); st.append(g); ctx.groups[id]=g; });
      ctx.line=ln; board.append(st,ln); }
    else if(S.board.kind==='scene'){
      board.classList.add('scene'); const row=hel('div','nh-row word scene-words'); board.append(row);
      (S.board.words||[]).forEach(c=>{ const e=hel('span','nh-wl'); e.textContent=c.t; e.style.opacity=0; ctx.cells[c.id]=e; row.append(e); });
      const wrap=hel('div','nh-scene hid'), im=hel('img'); im.alt=''; im.draggable=false; im.src=new URL(base+S.pic.src,location.href).href;
      const ar=()=>{ if(im.naturalWidth) wrap.style.setProperty('--ar',im.naturalWidth+'/'+im.naturalHeight); }; im.addEventListener('load',ar); ar(); wrap.append(im);
      Object.entries(S.board.spots||{}).forEach(([id,pt])=>{ const sp=hel('i','nh-spot'); sp.style.left=pt.x+'%'; sp.style.top=pt.y+'%'; wrap.append(sp); ctx.cells[id]=sp; });
      board.append(wrap); ctx.pic=wrap; }
    else if(S.pic){ const p=hel('img','nh-pic hid'); p.alt=''; p.draggable=false; p.src=new URL(base+S.pic.src,location.href).href; board.append(p); ctx.pic=p; }
    // the letters
    const row=hel('div','nh-row '+S.board.kind); board.append(row);
    (S.board.cells||[]).forEach(c=>{ let e;
      if(S.board.kind==='tiles'){ e=hel('div','nh-tile hid'); const b=hel('span','nh-b'); b.textContent=c.b; e.append(b); if(c.m){ const m=hel('span','nh-m'); m.textContent=c.m; b.append(m); } }
      else { e=hel('span','nh-wl'); e.textContent=c.t; e.style.opacity=0; }
      if(c.id) ctx.cells[c.id]=e; row.append(e); });
    // the sentence, word by word
    ctx.setText=t=>{ capT.textContent=''; ctx.words=[]; String(t).split(/\s+/).forEach((w,k,all)=>{ const s=hel('span','nh-w next'); s.textContent=w; capT.append(s); if(k<all.length-1) capT.append(' '); ctx.words.push(s); }); };
    ctx.setText(S.text||'');
    if(S.board.visible){ Object.values(ctx.cells).forEach(c=>{ c.classList.remove('hid'); c.style.opacity=1; }); }   // the example word is written first
    if(S.pic&&S.pic.visible&&ctx.pic) ctx.pic.classList.remove('hid');
    try{
      await wait(300,g);
      if(S.timeline){   // ONE recording for the whole slide; every action starts at its second in that recording (sound + animation stay together)
        if(S.audio) await fetch(base+S.audio).catch(()=>{}); live(g);
        const t0=Date.now(), jobs=[say(S.audio,g)];
        S.timeline.forEach(T=>jobs.push((async()=>{ await wait(Math.max(0,T.t*1000-(Date.now()-t0)),g); await Promise.all((T.do||[]).map(a=>act(a,ctx,g))); })()));
        jobs.push(wait((S.end||0)*1000,g));
        await Promise.all(jobs);
      }
      for(const B of (S.beats||[])) await beat(S,B,ctx,g);
      ctx.words.forEach(w=>{ w.classList.remove('past','next'); w.classList.add('now'); });
      live(g); if(done) done(i);
    }catch(e){ if(e!==STOP) console.error(e); }
  }
  return { play:i=>play(i,opt.onDone), stop:()=>{ ++gen; if(opt.stop) opt.stop(); if(opt.onState) opt.onState(false); } , onPlayState:null };
}
window.Nahw={mount};

/* the Lesson tab of a "nahw" lesson (LT.nahw in lesson.js) — same shell as the explainer: Read/Stop + Restart on the rail, the car moves page by page, auto-advances */
const np_done={};
window.showNahw=function(){
  $('#lesson').classList.remove('story');
  const host=el('div','scene xhost nhhost'); stage.append(host);
  const i=rd.page-1, np=nPages(), done=np_done[LESSON.id]=np_done[LESSON.id]||{}; let playing=false;
  const rail=on=>{ playing=on; if(!host.isConnected||tab!=='read') return; listenRail({on,label:'Read',stop:()=>{ rd.auto=false; rd.slideAuto=false; x.stop(); rail(false); },play:()=>{ rd.auto=true; rd.slideAuto=true; go(rd.page-1); }}); };
  if(typeof vStop==='function') vStop();
  const x=Nahw.mount(host,LESSON.nahw,{base:LESSON.base,play:u=>{ if(typeof vStop==='function') vStop(); return playFile(u); },stop:()=>{ if(typeof vStop==='function') vStop(); },
    onDone:k=>{ rail(false); done[k]=1; carFrac((k+1)/np); if(Object.keys(done).length>=np) award(LESSON.id,'read');
      if(rd.auto!==false&&rd.page<np) rd.autoT=setTimeout(()=>{ if(tab==='read'&&host.isConnected) readGo(1,true); },900); }});
  const go=k=>{ rail(true); carFrac(k/np); x.play(k); };
  window.nahwStop=()=>{ try{ x.stop(); }catch(e){} };
  window.nahwRestart=()=>{ rd.auto=true; rd.slideAuto=true; rd.page=1; if(typeof stopVoice==='function') stopVoice(); showRead(); };   // the star pop-up's "again": the animated slide starts over (its own sound, not the story player)
  carFrac(i/np); rail(false); if(typeof bookTag==='function') bookTag();
  rd.auto=rd.slideAuto!==false; go(i);
};
})();
;
/* ===== js/gramanim.js ===== */
/* GRAMMAR ANIMATION — ONE template for the Grammar tab (used by showGrammar in quiz-al.js when a card has "anim").
   Not text cards: each grammar card is one animated page (dots at the bottom, plays by itself, tap Restart to see again).
   Data only, in lesson.json "grammar":[{title, rows, anim:{kind, ...}}]  (rows stay as the plain text of the card):
     kind "sort"   bins:["am","is","are"], items:[{t:"He", bin:1, a?:audio}]      words fly into the bucket of their verb
     kind "morph"  steps:[{from:"I am a child.", to:"I'm a child.", map:[[0,1],[2],[3]], hl?:[j..], fa?, ta?, ans?:{t,a}}]
                   the long sentence turns into the short one / the question / the negative; map[j] = the from-words word j of "to" comes from
                   ([] = a new word that pops in); changed words light up; fa / ta = audio of the from / to sentence; ans = answer line shown after
     kind "reveal" items:[{t, a, hl?:"in", fig?:{place:"in"|"on"|"under"|"next to"|"between"|"in front of"|"behind"|"opposite"} | {arrow:"left"|"right"|"straight"|"stop"}
                   | {dist:"near"|"far", n:1|3} | {mark:"yes"|"no"}}], one:true = one big picture at a time (else the lines pile up)
     kind "pair"   items:[{l:{t,a}, r:{t,a}}]  opposites: two words slide in from both sides
   Audio paths are the same as the text cards used (data/en-shared/q/...). Star (award 'grammar') when every page played. */
(function(){
'use strict';
const STOP={stop:1};
const an=(e,kf,o)=>{ try{ return e.animate(kf,{duration:600,easing:'ease',fill:'both',...o}).finished.catch(()=>{}); }catch(x){ return Promise.resolve(); } };
const norm=w=>w.toLowerCase().replace(/[^a-z']/g,'');
const rich=(host,text,hl)=>{ host.textContent=''; const m=hl&&new RegExp('(^|[^A-Za-z\'])('+hl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![A-Za-z\'])','i').exec(text);
  if(!m){ host.append(text); return; } const k=m.index+m[1].length; host.append(text.slice(0,k)); const b=el('b','gr-hl'); b.textContent=m[2]; host.append(b,text.slice(k+m[2].length)); };
const blob=(x,y,r,c='#FF8A1F',cls='')=>`<g transform="translate(${x} ${y})"><g class="mv ${cls}"><ellipse rx="${r}" ry="${r*.92}" fill="${c}" stroke="#6B2E0C" stroke-width="3"/><circle cx="${-r*.32}" cy="${-r*.2}" r="${r*.26}" fill="#fff"/><circle cx="${r*.32}" cy="${-r*.2}" r="${r*.26}" fill="#fff"/><circle cx="${-r*.28}" cy="${-r*.18}" r="${r*.12}" fill="#222"/><circle cx="${r*.36}" cy="${-r*.18}" r="${r*.12}" fill="#222"/></g></g>`;
const WOOD='fill="#C98A4B" stroke="#6B2E0C" stroke-width="3" stroke-linejoin="round"';
const block=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" ${WOOD}/>`;
const table=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h*.22}" rx="4" ${WOOD}/><rect x="${x+w*.08}" y="${y}" width="${w*.1}" height="${h}" ${WOOD}/><rect x="${x+w*.82}" y="${y}" width="${w*.1}" height="${h}" ${WOOD}/>`;
/* figures: the mover (class .mv) is animated in; viewBox 200 x 120 */
const FIG={
  place(rel){ const g=(inner)=>`<svg viewBox="0 0 200 120" class="gr-svg">${inner}</svg>`;
    switch(rel){
      case 'in': return {svg:g(block(70,48,60,58).replace('/>',' opacity=".55"/>')+blob(100,76,17)+`<rect x="70" y="72" width="60" height="34" rx="4" ${WOOD}/>`),from:[0,-60]};
      case 'on': return {svg:g(table(60,60,80,46)+blob(100,40,17)),from:[0,-50]};
      case 'under': return {svg:g(blob(100,86,15)+table(60,44,80,62)),from:[0,50]};
      case 'next to': return {svg:g(block(95,56,50,50)+blob(55,82,22)),from:[-70,0]};
      case 'between': return {svg:g(block(30,56,44,50)+block(126,56,44,50)+blob(100,82,20)),from:[0,-60]};
      case 'in front of': return {svg:g(block(80,34,64,72)+blob(80,86,22)),from:[-60,0]};
      case 'behind': return {svg:g(blob(112,70,22)+block(68,44,64,62)),from:[60,0]};
      case 'opposite': return {svg:g(`<path d="M72 96 H128" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>`+blob(36,78,22)+blob(164,78,22,'#2E8FEA')),from:[-70,0]};
    } return {svg:g(blob(100,70,22)),from:[0,0]}; },
  arrow(d){ const rot={left:-90,right:90,straight:0}[d]; if(d==='stop') return {svg:`<svg viewBox="0 0 200 120" class="gr-svg"><polygon points="76,18 124,18 150,44 150,92 124,118 76,118 50,92 50,44" transform="translate(0 -6)" fill="#E8443A" stroke="#fff" stroke-width="6"/><text x="100" y="78" text-anchor="middle" font-size="30" fill="#fff" font-family="inherit">STOP</text></svg>`,from:[0,0]};
    return {svg:`<svg viewBox="0 0 200 120" class="gr-svg"><g transform="translate(100 60) rotate(${rot})"><path class="mv" d="M-18 40 V-6 H-40 L0 -48 L40 -6 H18 V40 Z" fill="#FFC928" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g></svg>`,from:[0,0],mv:d}; },
  /* near / far (Ahmed 2026-12-18): the child (blue) with the REAL thing of the sentence (desk, board, windows, doors): near = big and close with a short arrow, far = small and away with a long dotted arrow; the word near/far is written; 3 things = «many» */
  dist(f,t){ const near=f.dist==='near', k=((String(t||'').toLowerCase().match(/desk|board|window|door|chair|book|bag|table/)||['box'])[0]), n=f.n>1?3:1, sc=near?1:.62, ww=26*sc, gap=ww*.35, x0=near?64:128, B=98;
    const one=(cx)=>{ const w=ww, h=(k==='door'?46:k==='board'?26:k==='window'?30:34)*sc*1.25, x=cx-w/2, y=B-h;
      switch(k){ case 'door': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#B9733A" stroke="#6B2E0C" stroke-width="2.5"/><circle cx="${x+w*.8}" cy="${y+h*.55}" r="${2*sc+.8}" fill="#FFC928"/>`;
        case 'window': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#BFE6FF" stroke="#6B2E0C" stroke-width="2.5"/><path d="M${cx} ${y} V${y+h} M${x} ${y+h/2} H${x+w}" stroke="#6B2E0C" stroke-width="2"/>`;
        case 'board': return `<rect x="${x-w*.2}" y="${y}" width="${w*1.4}" height="${h*.8}" rx="2" fill="#2F7D4A" stroke="#8A5A2B" stroke-width="3"/>`;
        case 'desk': case 'table': return `<rect x="${x-3}" y="${y+h*.2}" width="${w+6}" height="${h*.2}" rx="2" ${WOOD}/><rect x="${x}" y="${y+h*.4}" width="${w*.12}" height="${h*.6}" ${WOOD}/><rect x="${x+w*.88}" y="${y+h*.4}" width="${w*.12}" height="${h*.6}" ${WOOD}/>`;
        default: return `<rect x="${x}" y="${y+h*.2}" width="${w}" height="${h*.8}" rx="3" ${WOOD}/>`; } };
    const total=n*ww+(n-1)*gap, cxs=Array.from({length:n},(_,i)=>x0+ww/2+i*(ww+gap)), tip=x0-4, lab=near?'near':'far';
    const arrow=`<path d="M50 ${B-8} H${tip}" stroke="#2E8FEA" stroke-width="3.5" stroke-linecap="round" ${near?'':'stroke-dasharray="1 7"'}/><path d="M${tip-9} ${B-16} L${tip} ${B-8} L${tip-9} ${B}" fill="none" stroke="#2E8FEA" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return {svg:`<svg viewBox="0 0 200 120" class="gr-svg"><path d="M6 ${B+1} H194" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round" opacity=".5"/>${blob(26,B-18,17,'#2E8FEA')}${arrow}<g class="mv">${cxs.map(one).join('')}</g><text x="${x0+total/2}" y="${near?22:36}" text-anchor="middle" font-size="18" font-weight="700" fill="#6B2E0C" font-family="inherit">${lab}</text></svg>`,from:[near?-30:40,0]}; },
  mark(m){ return {svg:`<svg viewBox="0 0 200 120" class="gr-svg">${m==='yes'?'<path class="mv" d="M52 62 L88 96 L150 28" fill="none" stroke="#5BD13A" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>':'<g class="mv" stroke="#E8443A" stroke-width="18" stroke-linecap="round"><path d="M56 22 L144 100"/><path d="M144 22 L56 100"/></g>'}</svg>`,from:[0,0]}; }
};
function figure(f,t){ if(f.place) return FIG.place(f.place); if(f.arrow) return FIG.arrow(f.arrow); if(f.dist) return FIG.dist(f,t); if(f.mark) return FIG.mark(f.mark); return null; }

window.gramFigure=figure;   // (the figure drawer, also used by the sweep tools)
window.gramAnim=function(cards){
  const wrap=el('div','quiz gan'); const title=el('h3','gan-title'), box=el('div','gan-box'), dots=el('div','gan-dots'); wrap.append(title,box,dots); stage.append(wrap);
  let gen=0, cur=0, playing=false; const done=new Set(STARS[LESSON.id]&&STARS[LESSON.id].grammar?cards.map((_,k)=>k):[]);
  const live=g=>{ if(g!==gen||!wrap.isConnected) throw STOP; };
  const wait=(ms,g)=>new Promise(r=>setTimeout(r,ms)).then(()=>live(g));
  const say=async(a,t,g)=>{ if(a===null) return; await qSound(a||alWordSrc(t),t); live(g); };
  const apo=(host,w)=>{ host.textContent=''; w.split("'").forEach((p,k)=>{ if(k){ const i=el('i','gm-ap'); i.textContent="'"; host.append(i); } host.append(p); }); };

  async function kSort(a,g){
    box.innerHTML=''; const tray=el('div','gs-tray'), bins=el('div','gs-bins'); box.append(tray,bins);
    const B=a.bins.map((t,i)=>{ const b=el('div','gs-bin c'+i), h=el('div','gs-h'), st=el('div','gs-stack'); h.textContent=t; b.append(h,st); bins.append(b); return {h,st}; });
    await an(bins,[{opacity:0,transform:'translateY(2rem)'},{opacity:1,transform:'none'}],{duration:500}); live(g);
    for(const it of a.items){ const c=el('div','gs-chip c'+it.bin); c.textContent=it.t; tray.append(c);
      await an(c,[{transform:'scale(0)'},{transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.3,1.5,.5,1)'}); await wait(300,g);
      const r0=c.getBoundingClientRect(); B[it.bin].st.append(c); const r1=c.getBoundingClientRect();
      await an(c,[{transform:`translate(${r0.left-r1.left}px,${r0.top-r1.top}px)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.3,1.3,.5,1)'}); live(g);
      const v=el('b','gs-v'); v.textContent=a.bins[it.bin]; c.append(' ',v); an(v,[{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:400});
      an(B[it.bin].h,[{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:450});
      if(it.a) await say(it.a,it.t,g); await wait(200,g); }
    await wait(500,g);
  }
  async function kMorph(a,g){
    for(const s of a.steps){ box.innerHTML=''; const st=el('div','gm-stack'), L1=el('div','gm-line'), L2=el('div','gm-line');
      const f=s.from.split(' '), t=s.to.split(' ');
      const F=f.map(w=>{ const e=el('span','gm-w'); e.textContent=w; L1.append(e); return e; });
      let mx=-1; const chg=t.map((w,j)=>{ const sr=s.map[j]||[]; const c=sr.length!==1||norm(f[sr[0]])!==norm(w)||sr[0]<mx; if(sr.length) mx=Math.max(mx,...sr); return s.hl?s.hl.includes(j):c; });
      const T=t.map((w,j)=>{ const e=el('span','gm-w gm-t'+(chg[j]?' chg':'')); apo(e,w); L2.append(e); return e; });
      st.append(L1,L2); box.append(st); T.forEach(e=>e.style.opacity=0);
      await an(L1,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:350}); live(g);
      if(s.fa) await say(s.fa,s.from,g); else await wait(900,g);
      const rf=F.map(e=>e.getBoundingClientRect()), rt=T.map(e=>e.getBoundingClientRect()), jobs=[], moved=new Set();
      s.map.forEach((sr,j)=>{ sr.forEach(i=>{ moved.add(i); const dx=rt[j].left-rf[i].left, dy=rt[j].top-rf[i].top;
          jobs.push(an(F[i],[{transform:'none',opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:1,offset:.7},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:1300,easing:'ease-in-out'})); });
        jobs.push(an(T[j],[{opacity:0,transform:'scale(.7)'},{opacity:0,transform:'scale(.7)',offset:.6},{opacity:1,transform:'scale(1.15)',offset:.85},{opacity:1,transform:'scale(1)'}],{duration:1300})); });
      F.forEach((e,i)=>{ if(!moved.has(i)) jobs.push(an(e,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.2)'}],{duration:700})); });
      await Promise.all(jobs); live(g); await say(s.ta,s.to,g);
      if(s.ans){ const A=el('div','gm-ans'); rich(A,s.ans.t); box.append(A); await an(A,[{opacity:0,transform:'translateY(1rem)'},{opacity:1,transform:'none'}],{duration:400}); await say(s.ans.a,s.ans.t,g); }
      await wait(700,g); }
  }
  async function kReveal(a,g){
    box.innerHTML=''; const list=el('div','gr-list'+(a.one?' one':'')); box.append(list);
    for(const it of a.items){ if(a.one) list.innerHTML=''; const row=el('div','gr-row'); const tx=el('div','gr-t'); rich(tx,it.t,it.hl); const fg=it.fig?figure(it.fig,it.t):null;
      if(fg){ const fw=el('div','gr-fig'); fw.innerHTML=fg.svg; row.append(fw); list.append(row); const mv=fw.querySelector('.mv');
        if(mv){ const sc=1; await an(mv,[{opacity:0,transform:`translate(${fg.from[0]}px,${fg.from[1]}px)`},{opacity:1,transform:'none'}].map(k=>k),{duration:fg.mv?500:800,easing:'cubic-bezier(.3,1.3,.5,1)'}); } }
      row.append(tx); if(!fg) list.append(row);
      await an(tx,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:350}); live(g);
      await say(it.a,it.t,g); await wait(a.one?900:350,g); }
    await wait(400,g);
  }
  async function kPair(a,g){
    box.innerHTML=''; const list=el('div','gp-list'); box.append(list);
    for(const it of a.items){ list.innerHTML=''; const row=el('div','gp-row'), l=el('div','gp-w c0'), m=el('div','gp-m'), r=el('div','gp-w c1'); l.textContent=it.l.t; r.textContent=it.r.t; m.innerHTML='<svg viewBox="0 0 80 40"><path d="M8 20 H72 M20 8 L6 20 L20 32 M60 8 L74 20 L60 32" fill="none" stroke="#6B2E0C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      row.append(l,m,r); list.append(row);
      await Promise.all([an(l,[{opacity:0,transform:'translateX(-40vw)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.3,1.2,.5,1)'}),an(r,[{opacity:0,transform:'translateX(40vw)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.3,1.2,.5,1)'})]); live(g);
      await an(m,[{transform:'scale(0)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:350}); await say(it.l.a,it.l.t,g); an(l,[{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:350});
      await say(it.r.a,it.r.t,g); an(r,[{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:350}); await wait(700,g); }
  }
  /* kind "text" = the book's own example (the part BEFORE the green box) as plain lines on the app background (never green): the lines show and are read one by one, then the next page starts by itself.
     a: {kind:"text", lines:[{t, a?, hl?}], pic?:"path"} */
  async function kText(a,g){
    box.innerHTML=''; const wr=el('div','gt-wrap'); if(a.pic){ const im=el('img','gt-pic'); im.src=a.pic; im.alt=''; wr.append(im); } const list=el('div','gt-list'); wr.append(list); box.append(wr);
    for(const it of a.lines){ const row=el('div','gt-line'); rich(row,it.t,it.hl); list.append(row);
      await an(row,[{opacity:0,transform:'translateY(.8rem)'},{opacity:1,transform:'none'}],{duration:350}); live(g);
      row.classList.add('on'); await say(it.a,it.t,g); row.classList.remove('on'); await wait(250,g); }
    await wait(600,g);
  }
  const KINDS={sort:kSort,morph:kMorph,reveal:kReveal,pair:kPair,text:kText};

  const rail=on=>{ if(!wrap.isConnected||tab!=='grammar') return; listenRail({on,label:'Read',stop:()=>{ ++gen; vStop(); playing=false; rail(false); },play:()=>run(cur,true)}); };
  const paint=()=>{ dots.innerHTML=''; cards.forEach((c,k)=>{ const d=el('button','gan-dot'+(k===cur?' on':'')+(done.has(k)?' ok':'')); d.setAttribute('aria-label',String(k+1)); d.addEventListener('click',()=>run(k,true)); dots.append(d); }); title.textContent=cards[cur].title||''; };
  async function run(i,auto){
    const g=++gen; vStop(); cur=i; box.className='gan-box'+(cards[i].anim.kind==='text'?' gt':''); paint(); playing=true; rail(true); carFrac(i/cards.length);
    try{ const a=cards[i].anim; await KINDS[a.kind](a,g); done.add(i); paint(); carFrac((i+1)/cards.length);
      if(done.size>=cards.length&&!showGrammar.done){ showGrammar.done=1; award(LESSON.id,'grammar'); }
      live(g); playing=false; rail(false); if(auto&&i<cards.length-1){ await wait(900,g); run(i+1,true); }
    }catch(e){ if(e!==STOP) console.error(e); } }
  window.gramStop=()=>{ ++gen; playing=false; };   // core.js stopVoice: leaving the tab / lesson stops the animation and its voice
  showGrammar.done=!!(STARS[LESSON.id]&&STARS[LESSON.id].grammar);
  setTimeout(()=>run(0,true),60);
};
})();
;
/* ===== js/report.js ===== */
/* REPORT A PROBLEM (2026-11-06, Ahmed). One small flag button, the same in every subject, so a parent / teacher who finds a mistake can tell the admin.
   WHERE: lesson screens = in the row above the tabs, right next to the book-page tag (#lmeta .lm-l, so it always sits beside the page number it belongs to);
   exam papers = the end of the exam header. Lessons supply nothing: the place is read from the app's own state (SUBJECT, LESSON, tab, qz, rd, vs, X).
   WHAT is sent: subject, unit, lesson, tab, book, book page, question number (and its position), the word / reading page, the comment and a quick reason.
   WHERE it goes: POST {api}/report (server/README.md). No server / no internet = kept on this device (es.reports) and sent later; admin.html shows both.
   Looks: css/report.css. Never add a per-screen report button: this file puts it in both places. */
const RP={open:false};
const RPT={
  ar:{title:'بلّغ عن مشكلة',kinds:[['answer','الإجابة غلط'],['picture','الصورة غلط'],['sound','الصوت غلط'],['text','كلمة مكتوبة غلط'],['other','حاجة تانية']],
    ph:'اكتب المشكلة (اختياري)',send:'ابعت',cancel:'إلغاء',thanks:'شكرًا! وصل البلاغ',kept:'اتحفظ وهيتبعت لما النت يرجع',unit:'الوحدة',lesson:'الدرس',page:'صفحة',q:'سؤال',word:'كلمة',
    tab:{...Object.fromEntries(Object.entries(TABDEF).map(([k,d])=>[k,d.rpAr])),exam:'ورقة تقييم'}},
  en:{title:'Report a problem',kinds:[['answer','Wrong answer'],['picture','Wrong picture'],['sound','Wrong sound'],['text','Spelling mistake'],['other','Something else']],
    ph:'Tell us what is wrong (optional)',send:'Send',cancel:'Cancel',thanks:'Thank you! Report sent',kept:'Saved. It will be sent when the internet is back',unit:'Unit',lesson:'Lesson',page:'Page',q:'Question',word:'Word',
    tab:{...Object.fromEntries(Object.entries(TABDEF).map(([k,d])=>[k,d.rpEn])),exam:'Exam paper'}}};
const rpT=()=>RPT.ar;   // 2026-12-26 (Ahmed): everything said to a parent is ARABIC whatever the subject's language (RPT.en kept only as data, never used)
const RPSUB={arabic:'عربي','en-ol':'إنجليزي OL','en-al':'إنجليزي AL',math:'رياضيات (إنجليزي)','math-ar':'رياضيات',german:'ألماني'};
const rpTab=k=>{ const id=(typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.id)||''; return TABNAMES[/^math/.test(id)?'mar':'ar'][k]; };   // the tab's ARABIC name (math: هيا نتدرب)
const RPFLAG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/></svg>';

// the place the child / parent is looking at, read from the app's state
function rpCtx(){
  const c={subject:SUBJECT?SUBJECT.id:'',subjectName:SUBJECT?SUBJECT.name:'',build:typeof APP_BUILD==='string'?APP_BUILD:'',view:innerWidth+'x'+innerHeight};
  if(!$('#exam').hidden){ c.tab='exam'; c.title=X.title||''; const g=X.groups&&X.groups[X.cur]; if(g) c.part=g.label;
    const m=X.lesson; if(m){ c.lesson=m.folder||m.id; c.unit=m.unit; } return c; }
  if(!LESSON) return c;
  const m=SUBJECT&&SUBJECT.lessons.find(l=>l.id===LESSON.id)||{};
  c.lesson=m.folder||LESSON.id; c.unit=m.unit; c.lessonNo=m.lesson; c.lessonTitle=m.title||LESSON.title||''; c.tab=tab; try{ if(typeof tabName==='function') c.tabName=rpTab(tab)||''; }catch(e){}   // the tab's name in THIS subject (math: هيا نتدرب / Exercise) for the dashboard header; c.go = the deep link (js/deeplink.js)
  c.go=[SUBJECT?SUBJECT.id:'',m.folder||'',tab].join('/');
  if(inQ()&&typeof qz!=='undefined'&&qz.list[qz.i]){ const s=qz.list[qz.i].set; c.book=qz.src; c.page=s.page; c.ex=s.ex; c.part=s.part||s.model||''; c.qi=qz.i+1; c.qn=qz.list.length; { const g=qGrp(s), L=qz.list.filter(q=>qGrp(q.set)===g); c.qp=L.indexOf(qz.list[qz.i])+1; c.qpn=L.length; }   /* qi/qn = place in the WHOLE tab list (old reports); qp/qpn = place inside this exercise = the stars the child sees (2026-12-18: «3 of 3» was the tab total) */ if(s.page!=null&&s.page!=='') c.go+='/p'+s.page; c.qtype=s.type; c.task=String(s.task||'').slice(0,120); }
  else if(tab==='words'&&LESSON.vocab&&LESSON.vocab[vs.i]){ c.wordNo=vs.i+1; c.word=LESSON.vocab[vs.i].word; const ps=m.pages&&[].concat(m.pages.words||[]); if(ps&&ps.length) c.page=ps[0]; }
  else if(tab==='read'){ const ps=m.pages&&[].concat(m.pages.read||[]); if(ps&&ps.length){ const pn=LESSON.pageNums||ps; c.page=nPages()>1?pn[Math.min(rd.page-1,pn.length-1)]:ps[0]; } if(nPages()>1) c.readPage=rd.page; }
  return c;
}
// a short human line for the popup, e.g. "الوحدة ١ · الدرس ٣ · أسئلة الكتاب · صفحة ١٤ · سؤال ٢"
function rpLine(c){ const t=rpT(), n=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), out=[];
  if(c.subjectName) out.push(RPSUB[c.subject]||c.subjectName);
  if(c.unit!=null&&c.unit!=='') out.push(t.unit+' '+n(c.unit)); if(c.lessonNo!=null&&c.lessonNo!=='') out.push(t.lesson+' '+n(c.lessonNo));
  if(c.tab) out.push(c.tabName||t.tab[c.tab]||c.tab);
  if(c.title) out.push(c.title);
  if(c.page!=null&&c.page!=='') out.push(t.page+' '+n(c.page));
  if(c.ex!=null&&c.ex!=='') out.push(t.q+' '+n(c.ex)); else if(c.qp) out.push(t.q+' #'+n(c.qp)+(c.qpn>1?' / '+n(c.qpn):'')); else if(c.qi) out.push(t.q+' #'+n(c.qi));
  if(c.word) out.push(t.word+' '+c.word);
  if(c.part&&c.tab==='exam') out.push(c.part);
  return out.join(' — '); }

// ---------- sending: server when there is one, else (or when it can't be reached) kept on this device ----------
const rpQueue=()=>wlGet('es.reports',[]);
const rpSave=q=>{ try{ localStorage.setItem('es.reports',JSON.stringify(q.slice(-100))); }catch(e){} };
async function rpPost(r){
  try{ await ESET_P; }catch(e){}
  const base=API(); if(!base) return false;
  const h={'Content-Type':'application/json'}, s=typeof sySession==='function'?sySession():null; if(s&&s.token) h.Authorization='Bearer '+s.token;
  try{ const x=await fetch(base+'/report',{method:'POST',headers:h,body:JSON.stringify({id:r.id,at:r.at,ctx:r.ctx,kind:r.kind,comment:r.comment,device:typeof syDevice==='function'?syDevice():''})});
    return x.ok||x.status===400; }catch(e){ return false; }   // 400 = the server will never accept it: don't keep trying
}
async function rpSend(r){ const q=rpQueue(); q.push(r); rpSave(q); if(await rpPost(r)){ r.sent=1; rpSave(q); return true; } return false; }
async function rpRetry(){ const q=rpQueue(), todo=q.filter(r=>!r.sent); for(const r of todo){ if(!(await rpPost(r))) break; r.sent=1; } if(todo.length) rpSave(q); }

// ---------- the popup ----------
function rpOpen(){
  if(RP.open) return; RP.open=true; hideHint(); if(typeof stopVoice==='function') stopVoice();
  const t=rpT(), c=rpCtx(), o=el('div','overlay rp-ov','<div class="rays"></div>'); o.dir='rtl';
  let kind='';
  o.insertAdjacentHTML('beforeend',`<div class="popup rp-pop" role="dialog" aria-label="${t.title}"><h2 class="outline">${t.title}</h2>
    <p class="rp-where">${rpLine(c)}</p>
    <div class="rp-kinds">${t.kinds.map(([k,l])=>`<button type="button" class="pill cream rp-k" data-k="${k}">${l}</button>`).join('')}</div>
    <textarea class="rp-txt" rows="3" maxlength="600" placeholder="${t.ph}"></textarea>
    <div class="btns"><button type="button" class="pill green rp-go">${t.send}</button><button type="button" class="pill cream rp-no">${t.cancel}</button></div></div>`);
  document.body.append(o);
  const close=()=>{ RP.open=false; o.remove(); };
  o.addEventListener('click',e=>{ if(e.target===o) close(); });
  $('.rp-no',o).onclick=close;
  $$('.rp-k',o).forEach(b=>b.onclick=()=>{ kind=kind===b.dataset.k?'':b.dataset.k; $$('.rp-k',o).forEach(x=>x.classList.toggle('on',x.dataset.k===kind)); });
  $('.rp-go',o).onclick=async()=>{ const go=$('.rp-go',o); go.disabled=true;
    try{ const kd=typeof kidNow==='function'?kidNow():null; if(kd) c.child={id:kd.id,name:kd.name}; }catch(e){}
    const r={id:'r_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),at:Date.now(),ctx:c,kind,comment:$('.rp-txt',o).value.trim()};
    const sent=await rpSend(r); $('.rp-pop',o).innerHTML=`<span class="car rp-car">${CAR('happy')}</span><p class="rp-where">${sent?t.thanks:t.kept}</p>`; setTimeout(close,1600); };   // a thank-you in the same popup, then it closes by itself
  if(typeof anim!=='undefined'&&anim) G.from($('.rp-pop',o),{scale:.9,opacity:0,duration:.2,ease:'power2.out',clearProps:'transform,opacity'});
}

// ---------- the button: lesson row (beside the page tag) and the exam header ----------
function rpButton(){ const b=el('button','rpbtn',RPFLAG); b.type='button'; b.setAttribute('aria-label','بلّغ عن مشكلة'); b.addEventListener('click',e=>{ e.stopPropagation(); rpOpen(); }); return b; }
(function(){
  const sg=$('#lesson .sign'); if(sg) sg.append(rpButton());   // end of the subject·term line (2026-11-14), no longer beside the page tag
  const xh=$('#exam > header'); if(xh) xh.append(rpButton());
  rpRetry(); addEventListener('online',rpRetry); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') rpRetry(); });
})();
;
