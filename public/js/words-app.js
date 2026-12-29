const EW_BUILD='7486b4ce08';
/* MADE BY tools/build-words.py from the files named below. Do not edit here. */
/* ===== js/words-boot.js ===== */
/* EASY WORDS — first file of the bundle: tells the shared accounts / credits code (welcome, sync, subs, coins, push) which settings file and server to use. */
const SETTINGS_FILE='data/words/settings.json';
const APP_ID='words';
;
/* ===== js/core.js ===== */
// Arabic-Indic (٠-٩) and Eastern Persian (۰-۹) digits typed anywhere count as Western digits: one helper, applied to every text box before any answer check
const DIG_RE=/[\u0660-\u0669\u06F0-\u06F9]/g, normDigits=s=>String(s==null?'':s).replace(DIG_RE,d=>{ const c=d.charCodeAt(0); return String(c>=0x6F0?c-0x6F0:c-0x660); });
document.addEventListener('input',e=>{ const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')&&DIG_RE.test(t.value)){ DIG_RE.lastIndex=0; const p=t.selectionStart; t.value=normDigits(t.value); try{ t.setSelectionRange(p,p); }catch(_){} } DIG_RE.lastIndex=0; },true);
/* CORE — shared helpers for every screen: drawings, sounds, motion, hints, popups, stars, navigation state.
   index.html loads js/app-first.js (core, lib, subjects, start) then js/app-rest.js; both made by tools/build-app.py from these files.
   Colours/sizes live in css/, words a child reads live in data/ — neither needs a change here. */
const G = window.gsap || null;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anim = !!G && !calm;
const OL = 'var(--ol)';   // outline colour (theme.css --ol) for the SVG drawings
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const el = (tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
/* Fetch + decode pictures ahead of time so they show whole at once, not strip by strip. Kept in _pre so the browser cache holds them.
   Only the newest 80 are kept: before, every picture of every lesson opened stayed in memory, and the iPad, short of memory, threw
   pictures (or the whole page) away and drew them again piece by piece. A picture asked again is moved to the end, not doubled. */
const _pre=[], PRE_MAX=80; function preloadImgs(list){ [...new Set((list||[]).filter(Boolean))].forEach(u=>{ if(!/\.(jpe?g|png|webp)$/i.test(u)) return;
  const k=_pre.findIndex(x=>x._u===u); if(k>=0){ _pre.push(_pre.splice(k,1)[0]); return; }
  const i=new Image(); i.decoding='async'; i._u=u; i.src=u; _pre.push(i); if(i.decode) i.decode().catch(()=>{}); });
  if(_pre.length>PRE_MAX) _pre.splice(0,_pre.length-PRE_MAX); }
/* COUNT PICTURE — ONE component for every subject (Marwa 2026-11-06): the library keeps ONE unit picture (one banana, one bee) and
   never one picture per count. Data writes the unit + the count after "#": "../../pics/banana-single.png#5". Every json goes through
   get(), so cpicFill draws the unit n times (rows of up to 5, the last row centred) into ONE transparent picture and puts it in the
   string's place (marked data:image/png;cpic=1 so css/frame.css shows it as a cut-out, no frame): every screen (count, choose, link, pick, yes/no, lesson pages, exams) shows it like any other picture. */
const CPIC_RE=/\.(png|jpe?g|webp)#(\d+)([nf]*)$/i, _cpic={};   /* flags after the count: n = the number written above, f = faded (an "inactive" picture = the SAME library picture at low opacity, Ahmed 2026-11-19: no separate off pictures) */
const cpicCols=n=>n<=4?n:Math.min(5,Math.ceil(n/2));
/* NUMBER CARD: "#6n" = the same repeated unit with the digit 6 written big above it (transparent, no card), for any lesson that teaches a number (English OL u5l3). */
const CPIC_COL={6:'#ffffff',7:'#ffe27a',8:'#ffb36b',9:'#9fe3ff',10:'#c9f7a5'};
function cpicMake(src,n,fl){ fl=fl===true?'n':(fl||''); const dig=/n/.test(fl), fad=/f/.test(fl), k=src+'#'+n+fl; if(_cpic[k]) return _cpic[k];
  return _cpic[k]=new Promise(ok=>{ const im=new Image(); im.onload=async()=>{ const s=Math.min(1,260/Math.max(im.naturalWidth,im.naturalHeight)), w=Math.round(im.naturalWidth*s), h=Math.round(im.naturalHeight*s), g=Math.round(Math.max(w,h)*.12), cols=cpicCols(n), rows=Math.ceil(n/cols), c=document.createElement('canvas');
    const gw=cols*w+(cols-1)*g, gh=rows*h+(rows-1)*g, th=dig?Math.round(h*1.25):0; c.width=Math.max(gw,dig?Math.round(th*1.1):0); c.height=gh+th+(dig?g:0); const x=c.getContext('2d'), ox=(c.width-gw)/2, oy=th+(dig?g:0);
    if(dig){ try{ await document.fonts.ready; }catch(e){} x.font='700 '+Math.round(th*.8)+'px '+(getComputedStyle(document.body).fontFamily||'sans-serif'); x.textAlign='center'; x.textBaseline='middle'; x.lineJoin='round'; x.lineWidth=Math.round(th*.14); x.strokeStyle='#6b2d12'; x.strokeText(String(n),c.width/2,th/2); x.fillStyle=CPIC_COL[n]||'#fff'; x.fillText(String(n),c.width/2,th/2); }
    for(let i=0;i<n;i++){ const r=Math.floor(i/cols), inRow=Math.min(cols,n-r*cols), off=(cols-inRow)*(w+g)/2; x.globalAlpha=fad?.3:1; x.drawImage(im,ox+off+(i%cols)*(w+g),oy+r*(h+g),w,h); }
    ok(c.toDataURL('image/png').replace('data:image/png;','data:image/png;cpic=1;')); }; im.onerror=()=>ok(src); im.src=src; }); }
/* MIXED GROUPS (Marwa/Ahmed 2026-11-18, booklet "3 elephants + 1" / "which picture shows 2+4"): "unit-a#3 plus unit-b#1" = a group of 3 a, a plus sign, a group of 1 b; "unit-a#2 and unit-b#4" = the same without the plus sign (two kinds side by side in one picture, a gap between) */
const CPIC_MIX=/^[^#+|]+\.(png|jpe?g|webp)#\d+f?([+|][^#+|]+\.(png|jpe?g|webp)#\d+f?)+$/i;
function cpicMix(spec,base){ const k='mix:'+spec; if(_cpic[k]) return _cpic[k];
  const parts=spec.split(/([+|])/), gs=[], seps=[]; parts.forEach((t,i)=>{ if(i%2) seps.push(t); else { const m=t.match(/^(.*)#(\d+)(f?)$/); gs.push({src:new URL(m[1],base).href,n:+m[2],f:!!m[3]}); } });
  return _cpic[k]=Promise.all(gs.map(g=>new Promise(r=>{ const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=g.src; }))).then(ims=>{
    if(ims.some(i=>!i)) return spec;
    if(!seps.includes('+')){ /* kinds side by side in ONE compact block (the book's boxes): all things in a near-square grid, first kind first */ const U=140, G=14, all=[]; gs.forEach((g,i)=>{ for(let j=0;j<g.n;j++) all.push({im:ims[i],f:g.f}); }); const cols=Math.ceil(Math.sqrt(all.length*1.15)), rows=Math.ceil(all.length/cols), c=document.createElement('canvas'); c.width=cols*(U+G)-G; c.height=rows*(U+G)-G; const x=c.getContext('2d');
      all.forEach((o,j)=>{ const im=o.im; x.globalAlpha=o.f?.3:1; const r=Math.floor(j/cols), inRow=Math.min(cols,all.length-r*cols), off=(cols-inRow)*(U+G)/2, sc=Math.min(U/im.naturalHeight,U/im.naturalWidth), w=im.naturalWidth*sc, h=im.naturalHeight*sc; x.drawImage(im,off+(j%cols)*(U+G)+(U-w)/2,r*(U+G)+(U-h)/2,w,h); });
      return c.toDataURL('image/png').replace('data:image/png;','data:image/png;cpic=1;'); }
    const U=150, G=26, pl=64, boxes=gs.map((g,i)=>{ const im=ims[i], s=Math.min(U/im.naturalHeight,U/im.naturalWidth), w=Math.round(im.naturalWidth*s), h=Math.round(im.naturalHeight*s), cols=cpicCols(g.n), rows=Math.ceil(g.n/cols); return {im,w,h,cols,rows,gw:cols*w+(cols-1)*G*.4,gh:rows*h+(rows-1)*G*.4}; });
    const mh=Math.max(...boxes.map(b=>b.gh)), W=boxes.reduce((a,b,i)=>a+b.gw+(i?(seps[i-1]==='+'?pl+G:G*1.6):0),0), c=document.createElement('canvas'); c.width=Math.round(W); c.height=Math.round(mh); const x=c.getContext('2d'); let ox=0;
    boxes.forEach((b,i)=>{ if(i){ if(seps[i-1]==='+'){ x.font='700 '+Math.round(pl*.9)+'px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.lineJoin='round'; x.lineWidth=8; x.strokeStyle='#6b2d12'; x.strokeText('+',ox+(pl+G)/2,mh/2); x.fillStyle='#fff'; x.fillText('+',ox+(pl+G)/2,mh/2); ox+=pl+G; } else ox+=G*1.6; }
      const oy=(mh-b.gh)/2; x.globalAlpha=gs[i].f?.3:1; for(let j=0;j<gs[i].n;j++){ const r=Math.floor(j/b.cols), inRow=Math.min(b.cols,gs[i].n-r*b.cols), off=(b.cols-inRow)*(b.w+G*.4)/2; x.drawImage(b.im,ox+off+(j%b.cols)*(b.w+G*.4),oy+r*(b.h+G*.4),b.w,b.h); } ox+=b.gw; });
    return c.toDataURL('image/png').replace('data:image/png;','data:image/png;cpic=1;'); }); }

/* LIVE SCENES (Ahmed 2026-11-19): a workbook picture made of repeated things / numbers / hands / tables is never stored as a picture. data/live-scenes.json
   holds a tiny recipe per scene and a lesson / question writes "live:<scene id>" where the picture would be; every json goes through get(), so cpicFill draws the scene
   from the LIBRARY pictures (one unit picture repeated, faded / crossed / boxed ones, dashed match lines, number badges, a baseline) into one picture in that place.
   recipe: {u:unit px, gap, frame:true (thin white frame) , line:{color, badges:[..]} (floor line under the things, badge under each group),
            rows:[{items:[{p:"candy",n:4,s:1,fade:0,cross:0,box:0,rot:0,badge:"1"}], sep:"−", gap}], link:true (dashed lines between the things of two rows)}
   a table: {table:{head:["..",..], rows:[{label:"..", p:"id", n:6, off:2}], cell:70}}: a label column + cells with one picture each, the first `off` of a row faded. */
const LIVE_RE=/^live:[A-Za-z0-9_-]+$/; let _live=null; const _livec={};
const liveSpecs=()=>_live||(_live=fetch('data/live-scenes.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
const liveImg=(M,id)=>new Promise(ok=>{ const f=M.files[(M.merged&&M.merged[id])||id]||M.files[id]; if(!f) return ok(null); const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>ok(null); im.src='data/pics/'+f; });
function liveMake(id){ if(_livec[id]) return _livec[id];
  return _livec[id]=Promise.all([liveSpecs(),picMap()]).then(async([S,M])=>{ const sp=S[id]; if(!sp) return 'live:'+id;
    const ids=new Set(); (sp.rows||[]).forEach(r=>r.items.forEach(it=>ids.add(it.p))); ((sp.table&&Array.isArray(sp.table.rows)&&sp.table.rows)||[]).forEach(r=>{ if(r.p) ids.add(r.p); }); ((sp.table&&sp.table.cols)||[]).forEach(r=>{ if(r.p) ids.add(r.p); });
    const IM={}; await Promise.all([...ids].map(async p=>{ IM[p]=await liveImg(M,p); })); if([...ids].some(p=>!IM[p])) return 'live:'+id;
    try{ await document.fonts.ready; }catch(e){}
    const c=sp.table?liveTable(sp,IM):liveRows(sp,IM); return c.toDataURL('image/png').replace('data:image/png;',sp.frame||sp.table?'data:image/png;scene=1;':'data:image/png;cpic=1;'); }); }
function liveRows(sp,IM){ const U=sp.u||150, G=sp.gap==null?18:sp.gap, PAD=sp.frame?18:6, FONT=getComputedStyle(document.body).fontFamily||'sans-serif';
  const fit=(it)=>{ const im=IM[it.p], bx=U*(it.s||1), sc=Math.min(bx/im.naturalWidth,bx/im.naturalHeight), r=!!(it.rot&&Math.abs(it.rot)===90); let w=im.naturalWidth*sc, h=im.naturalHeight*sc; if(r){ const t=w; w=h; h=t; } return {im,w,h,sc}; };
  const rows=sp.rows.map(r=>({r,g:r.items.map(it=>({it,u:Array.from({length:it.n||1},()=>fit(it))}))}));
  const cellW=sp.link?Math.max(...rows.flatMap(R=>R.g.flatMap(g=>g.u.map(u=>u.w)))):0;
  rows.forEach(R=>{ R.gap=R.r.gap==null?G:R.r.gap; R.h=0; R.w=0; R.g.forEach((g,gi)=>{ g.x=R.w+(gi?(R.r.sep?60:G*1.6):0); g.w=g.u.reduce((a,u,i)=>a+(cellW||u.w)+(i?R.gap:0),0); g.h=Math.max(...g.u.map(u=>u.h)); R.w=g.x+g.w; R.h=Math.max(R.h,g.h); }); });
  const lineH=sp.line?64:0, rowGap=sp.link?58:(sp.rowGap==null?24:sp.rowGap), vl=sp.vline?70:0;
  const W=Math.max(...rows.map(R=>R.w))+PAD*2+vl, H=rows.reduce((a,R,i)=>a+R.h+(i?rowGap:0),0)+PAD*2+lineH+(sp.link?0:0), c=document.createElement('canvas'), S=2; c.width=Math.round(W*S); c.height=Math.round(H*S); const x=c.getContext('2d'); x.scale(S,S);
  if(sp.frame){ x.fillStyle='#fff'; x.strokeStyle='rgba(60,60,80,.25)'; x.lineWidth=2; x.beginPath(); x.roundRect(1,1,W-2,H-2,16); x.fill(); x.stroke(); }
  let y=PAD; const pos=[];
  rows.forEach((R,ri)=>{ const ox=PAD+vl+(sp.align==='left'?0:(W-PAD*2-vl-R.w)/2); const rp=[]; pos.push(rp);
    R.g.forEach((g,gi)=>{ const it=g.it; let ux=ox+g.x; g.u.forEach((u,i)=>{ const slot=cellW||u.w, px=ux+(slot-u.w)/2, py=y+R.h-u.h, last=g.u.length-i, faded=it.fade&&last<=it.fade, crossed=it.cross&&last<=it.cross;
        x.save(); x.globalAlpha=faded?.3:1; if(it.rot){ x.translate(px+u.w/2,py+u.h/2); x.rotate(it.rot*Math.PI/180); x.drawImage(u.im,-u.sc*u.im.naturalWidth/2,-u.sc*u.im.naturalHeight/2,u.sc*u.im.naturalWidth,u.sc*u.im.naturalHeight); } else x.drawImage(u.im,px,py,u.w,u.h); x.restore();
        if(crossed){ x.strokeStyle='#d32f2f'; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.moveTo(px,py); x.lineTo(px+u.w,py+u.h); x.moveTo(px+u.w,py); x.lineTo(px,py+u.h); x.stroke(); }
        rp.push({x:px+u.w/2,t:py,b:py+u.h}); ux+=slot+R.gap; });
      if(it.box){ const n=g.u.length, k=Math.min(it.box,n), x0=ox+g.x+(n-k)*((cellW||g.u[0].w)+R.gap)-8, x1=ox+g.x+g.w+8; x.strokeStyle='#444'; x.lineWidth=3; x.strokeRect(x0,y-8,x1-x0,R.h+16); }
      if(R.r.sep&&gi<R.g.length-1){ x.font='700 54px '+FONT; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#444'; x.fillText(R.r.sep,ox+g.x+g.w+30,y+R.h/2); }
      if(it.badge!=null){ const bx=ox+g.x+g.w/2, by=y+R.h+(sp.line?42:0); liveBadge(x,bx,by,it.badge,FONT); } });
    y+=R.h+rowGap; });
  if(sp.link) for(let r=0;r+1<rows.length;r++) for(let i=0;i<Math.min(pos[r].length,pos[r+1].length);i++){ x.strokeStyle='#444'; x.lineWidth=2; x.setLineDash([5,5]); x.beginPath(); x.moveTo(pos[r][i].x,pos[r][i].b+4); x.lineTo(pos[r+1][i].x,pos[r+1][i].t-4); x.stroke(); x.setLineDash([]); }
  if(sp.line){ const ly=PAD+rows.reduce((a,R,i)=>a+R.h+(i?rowGap:0),0)+6; x.strokeStyle=sp.line.color||'#d62e8f'; x.lineWidth=5; x.beginPath(); x.moveTo(PAD,ly); x.lineTo(W-PAD,ly); x.stroke(); }
  if(sp.vline){ x.strokeStyle='#d32f2f'; x.lineWidth=6; x.beginPath(); x.moveTo(PAD+22,PAD); x.lineTo(PAD+22,H-PAD); x.stroke(); }
  return c; }
function liveBadge(x,bx,by,t,FONT){ x.fillStyle='#fb9b2a'; x.beginPath(); x.arc(bx,by,22,0,7); x.fill(); x.fillStyle='#fff'; x.font='700 26px '+FONT; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(t),bx,by+2); }
function liveTableV(sp,IM){ const T=sp.table, cell=T.cell||64, FONT=getComputedStyle(document.body).fontFamily||'sans-serif', nrow=T.rows, nc=T.cols.length, lh=34, W=nc*cell+2, H=nrow*cell+lh+2, S=2, c=document.createElement('canvas'); c.width=W*S; c.height=H*S; const x=c.getContext('2d'); x.scale(S,S);
  x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.strokeStyle='#222'; x.lineWidth=2; x.font='700 20px '+FONT; x.textBaseline='middle'; x.textAlign='center';
  T.cols.forEach((col,ci)=>{ const cx=1+(T.rtl!==false?nc-1-ci:ci)*cell; for(let r=0;r<nrow;r++){ const y=1+r*cell; x.strokeRect(cx,y,cell,cell); const k=nrow-1-r; if(col.p){ const im=IM[col.p], sc=Math.min((cell-12)/im.naturalWidth,(cell-12)/im.naturalHeight); x.globalAlpha=k<col.n?1:.28; x.drawImage(im,cx+(cell-im.naturalWidth*sc)/2,y+(cell-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc); x.globalAlpha=1; } }
    x.strokeRect(cx,1+nrow*cell,cell,lh); x.fillStyle='#222'; x.fillText(col.label||'',cx+cell/2,1+nrow*cell+lh/2); });
  return c; }
function liveTable(sp,IM){ if(sp.table.cols) return liveTableV(sp,IM); const T=sp.table, cell=T.cell||64, FONT=getComputedStyle(document.body).fontFamily||'sans-serif', ncol=Math.max(...T.rows.map(r=>r.n)), lw=T.labelW||90, rtl=T.rtl!==false, hh=T.head?36:0, W=lw+ncol*cell+2, H=hh+T.rows.length*cell+2, S=2, c=document.createElement('canvas'); c.width=W*S; c.height=H*S; const x=c.getContext('2d'); x.scale(S,S);
  x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.strokeStyle='#222'; x.lineWidth=2; x.font='700 22px '+FONT; x.textBaseline='middle'; x.textAlign='center';
  T.rows.forEach((r,ri)=>{ const y=hh+ri*cell+1, lx=rtl?1+ncol*cell:1, cx0=rtl?1:1+lw; x.strokeRect(lx,y,lw,cell); x.fillStyle='#222'; x.fillText(r.label||'',lx+lw/2,y+cell/2);
    for(let i=0;i<ncol;i++){ const cx=cx0+i*cell; x.strokeRect(cx,y,cell,cell); if(i<r.n&&r.p){ const im=IM[r.p], sc=Math.min((cell-12)/im.naturalWidth,(cell-12)/im.naturalHeight); x.globalAlpha=(r.off&&i<r.off)?.28:1; x.drawImage(im,cx+(cell-im.naturalWidth*sc)/2,y+(cell-im.naturalHeight*sc)/2,im.naturalWidth*sc,im.naturalHeight*sc); x.globalAlpha=1; } } });
  if(T.head){ x.fillStyle='#222'; (T.head||[]).forEach((t,i)=>{ x.fillText(t,(rtl?1:1+lw)+i*cell+cell/2,hh/2); }); }
  return c; }
function cpicFill(d,url){ const todo=[], base=new URL(url,location.href);
  const walk=o=>{ if(o&&typeof o==='object') for(const k in o){ const v=o[k]; if(typeof v==='string'){ if(CPIC_MIX.test(v)){ todo.push(cpicMix(v,base).then(u=>{ o[k]=u; })); continue; } const m=v.match(CPIC_RE); if(m) todo.push(cpicMake(new URL(v.slice(0,v.lastIndexOf('#')),base).href,+m[2],m[3]).then(u=>{ o[k]=u; })); else if(LIVE_RE.test(v)) todo.push(liveMake(v.slice(5)).then(u=>{ o[k]=u; })); } else walk(v); } };
  walk(d); return Promise.all(todo).then(()=>d); }
/* THE PICTURE KEY (Marwa 2026-11-08): a lesson / question / exam points at a picture by its library id (the name in ../../pics/<id>.png). data/pics/map.json
   (written by tools/pics/reindex.py) says which FILE an id has now (png / jpg / webp) and which weak ids were merged into which. Every json goes through get(),
   so picFix writes the CURRENT file of the id into the string: replace / add / merge a library picture and the whole app follows, no lesson json to edit. */
const PIC_RE=/^(.*\/pics\/)([A-Za-z0-9_-]+)\.(png|jpe?g|webp)(#\d+[nf]*)?$/i; let _picmap=null;
const picMap=()=>_picmap||(_picmap=fetch('data/pics/map.json').then(r=>r.ok?r.json():{files:{},merged:{}}).catch(()=>({files:{},merged:{}})));
/* ANIMATED PICTURES (RULES.md «Animated pictures section»): a vocab word that says `anim:<id>` shows the approved item's still frame (data/pics/animated/<id>/<still>) instead of its own picture; the motion plays only after the word is written right (wordmotion.js). Questions never use `anim`. */
let _animidx=null; const animIdx=()=>_animidx||(_animidx=fetch('data/pics/animated/index.json').then(r=>r.ok?r.json():{items:{}}).catch(()=>({items:{}})));
function picFix(d,url){ if(/\/pics\/(pics|map|animated\/index)\.json$/.test(url)) return d; return Promise.all([picMap(),animIdx()]).then(([M,AN])=>{ const walk=o=>{ if(o&&typeof o==='object'){ if(typeof o.anim==='string'&&typeof o.img==='string'){ const it=AN.items&&AN.items[o.anim]; const m=o.img.match(/^(.*\/pics\/)/); if(it&&it.approved&&it.still&&m) o.img=m[1]+'animated/'+o.anim+'/'+it.still; } for(const k in o){ const v=o[k]; if(typeof v==='string'){ const m=v.match(PIC_RE); if(m){ let id=m[2]; for(let n=0;n<4&&M.merged[id];n++) id=M.merged[id]; const f=M.files[id]; if(f&&f!==m[2]+'.'+m[3]) o[k]=m[1]+f+(m[4]||''); } } else walk(v); } } }; walk(d); return d; }); }
const get = url => fetch(url).then(r=>{ if(!r.ok) throw new Error(url); return r.json(); }).then(d=>picFix(d,url)).then(d=>cpicFill(d,url));

/* ---------- Drawings ---------- */
let gid=0;
/* the game lettering for big names: letters wrapped one by one so css can tilt / resize them (Arabic stays joined: no wrapping) */
/* ONE title renderer for both apps' lesson maps: «حرف ن» -> small thin raised word + the letter big beside it (drawing only, data titles unchanged) */
// map label of a lesson (Ahmed 2026-12-10): letter lessons show ONLY the letters ("Phonics Uu Jj" -> "Uu Jj"), number lessons ONLY the numbers ("Numbers From 6 to 10" -> "6 - 10"); lesson pages/headers keep the full title. One function for both apps + road + grid.
const LETTER_NAMES={'الباء':'ب','اللام':'ل','السين':'س','النون':'ن','الراء':'ر','الفاء':'ف','الكاف':'ك','القاف':'ق','الياء':'ي','العين':'ع','الشين':'ش','الواو':'و','الهاء':'ه','الذال':'ذ','الظاء':'ظ','الزاي':'ز','الطاء':'ط','الصاد':'ص','الضاد':'ض','الثاء':'ث','الغين':'غ'};
const mapLabel=t=>{ t=String(t||'').trim(); let m=/^Phonics\s+(.+)$/i.exec(t); if(m) return m[1]; m=/^حرف\s+(\S+)$/.exec(t); if(m) return LETTER_NAMES[m[1]]||m[1]; m=/^Numbers\s+(?:From\s+)?(\d+)\s+to\s+(\d+)$/i.exec(t); return m?`${m[1]} - ${m[2]}`:t; };
const lessonTitleHTML=t=>{ const l=mapLabel(t); return l!==String(t||'').trim()?`<b class="lt-l lt-big">${l}</b>`:null; };
const GT=s=>/[\u0600-\u06FF]/.test(s)?s:String(s).split(' ').map(w=>`<span class="w">${[...w].map(ch=>`<i>${ch}</i>`).join('')}</span>`).join(' ');
const STAR_PATH = (()=>{ const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?21:44; p.push((50+r*Math.cos(a)).toFixed(1)+' '+(54+r*Math.sin(a)).toFixed(1)); } return 'M'+p.join('L')+'Z'; })();
function STAR(on=true){
  if(!on) return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${STAR_PATH}" fill="rgba(110,60,0,.28)" stroke="rgba(110,60,0,.45)" stroke-width="9" stroke-linejoin="round"/></svg>`;
  const id='st'+(gid++);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--star-a)"/><stop offset=".5" stop-color="var(--star-b)"/><stop offset="1" stop-color="var(--star-c)"/></linearGradient></defs>
  <path d="${STAR_PATH}" fill="var(--star-under)" stroke="var(--star-under)" stroke-width="11" stroke-linejoin="round" transform="translate(0 3)"/>
  <path d="${STAR_PATH}" fill="url(#${id})" stroke="var(--star-edge)" stroke-width="9" stroke-linejoin="round"/>
  <path d="M30 46Q38 28 50 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><circle cx="25" cy="55" r="3" fill="#fff" opacity=".8"/>
  <path d="M63 76l5 3 3-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`;
}
function CAR(mood='happy'){
  const id='cr'+(gid++);
  const mouth = mood==='wow'
    ? `<ellipse cx="104" cy="56" rx="8" ry="9" fill="var(--car-mouth)" stroke="${OL}" stroke-width="3"/><ellipse cx="104" cy="61" rx="5" ry="3.4" fill="var(--car-tongue)"/>`
    : mood==='sad' ? `<path d="M94 62Q104 52 114 62" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`
    : `<path d="M88 50Q104 74 122 50Z" fill="var(--car-mouth)" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M91 51.500H119Q116 56 104 56Q94 56 91 51.500Z" fill="#fff"/><path d="M96 63Q104 58 113 63Q108 69 104 69Q99 69 96 63Z" fill="var(--car-tongue)"/>`;
  const eye=(x)=>`<ellipse cx="${x}" cy="25" rx="12.5" ry="14" fill="#fff" stroke="${OL}" stroke-width="3.2"/><ellipse cx="${x+2}" cy="28" rx="7.600" ry="8.600" fill="var(--car-iris)"/><circle cx="${x+2}" cy="29" r="4.400" fill="var(--car-pupil)"/><circle cx="${x+4.500}" cy="24.500" r="2.800" fill="#fff"/><circle cx="${x-1}" cy="32" r="1.400" fill="#fff"/>`;
  const lid=(x)=>`<rect class="lid" x="${x-13}" y="10" width="26" height="30" rx="12" fill="var(--car-lid)" transform="scale(1 0)" style="transform-box:fill-box;transform-origin:top"/>`;
  return `<svg viewBox="-4 -6 136 98" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--car-1)"/><stop offset=".55" stop-color="var(--car-2)"/><stop offset="1" stop-color="var(--car-3)"/></linearGradient></defs><g class="cb">
  <ellipse cx="66" cy="87" rx="56" ry="5" fill="rgba(60,20,0,.3)"/>
  <path d="M5 60Q3 42 21 38L34 14Q41 3 56 3H88Q104 3 110 14L118 34Q130 40 130 56V66Q130 76 120 76H14Q5 76 5 66Z" fill="url(#${id})" stroke="${OL}" stroke-width="3.600" stroke-linejoin="round"/>
  <path d="M7 64H128V67Q128 74 119 74H15Q7 74 7 67Z" fill="var(--car-shade)" opacity=".55"/>
  <path d="M44 9Q50 6 58 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/><path d="M12 46Q14 41 22 40" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"/>
  ${eye(62)}${eye(92)}${lid(62)}${lid(92)}
  <ellipse cx="80" cy="48" rx="5.500" ry="3.300" fill="var(--car-cheek)" opacity=".9"/><ellipse cx="124" cy="46" rx="4" ry="2.800" fill="var(--car-cheek)" opacity=".0"/>
  ${mouth}
  <circle cx="124" cy="46" r="6.500" fill="var(--car-light)" stroke="${OL}" stroke-width="3"/><circle cx="122.500" cy="44" r="2" fill="#fff"/>
  <rect x="3" y="48" width="9" height="10" rx="3.500" fill="var(--car-bumper)" stroke="${OL}" stroke-width="2.800"/>
  <g class="wheel"><circle cx="34" cy="74" r="14.500" fill="var(--car-tyre)" stroke="${OL}" stroke-width="3.600"/><circle cx="34" cy="74" r="7" fill="var(--car-hub)" stroke="${OL}" stroke-width="2.600"/><path d="M34 66.500v5M34 77v5M26.500 74h5M37 74h5" stroke="var(--car-spoke)" stroke-width="2.600" stroke-linecap="round"/></g>
  <g class="wheel"><circle cx="98" cy="74" r="14.500" fill="var(--car-tyre)" stroke="${OL}" stroke-width="3.600"/><circle cx="98" cy="74" r="7" fill="var(--car-hub)" stroke="${OL}" stroke-width="2.600"/><path d="M98 66.500v5M98 77v5M90.500 74h5M101 74h5" stroke="var(--car-spoke)" stroke-width="2.600" stroke-linecap="round"/></g>
  </g></svg>`;
}
const FLASK = c=>`<svg x="22" y="20" width="36" height="46" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>`;
/* ACCESS: every subject / unit / lesson has a status. 'open' = playable. 'soon' = not added yet (faded + "Soon", not tappable). 'locked' = exists but needs coins or a subscription (chunky padlock + chain).
   Set per item with "status" (and optional "coins" cost) in data/course.json (subjects) or the subject's json (units / lessons); the future admin dashboard writes the same two fields.
   Nothing written = 'open' when it has content, otherwise 'soon'. COURSE.access (off for now) holds the free-trial rule: {enabled, trial:{units:N free units per subject}, coins:default price}.
   Things the child unlocked with coins are remembered in localStorage (es.unlocked) by id; the real coin balance / server comes later.
   NOW (Marwa 2026-11-05): the whole rule (the admin's state per item, the free policy for new users, coins) is in js/coins.js coinAccess; see docs/coins-and-admin.md. */
function accessOf(o,hasContent,id,idx,kind){ return coinAccess(o,hasContent,id,idx,kind); }
const COINTXT=n=>n?`${n} ${isAr()?'كريدت':'credits'}`:'';
/* a chunky childlike padlock (3D: dark underside, glossy gold face, thick silver shackle), drawn in a 60 x 68 box; used by the home books, the lesson circles and the chained unit books */
const PADLOCK=`<g class="padlock"><path d="M17 31V21a13 13 0 0 1 26 0v10" fill="none" stroke="var(--btn-ol)" stroke-width="11.500" stroke-linecap="round"/><path d="M17 31V21a13 13 0 0 1 26 0v10" fill="none" stroke="var(--lock-metal)" stroke-width="6" stroke-linecap="round"/><path d="M20 29V21a10 10 0 0 1 6.500-9.300" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>
  <rect x="4" y="32" width="52" height="34" rx="14" fill="var(--lock-body-dk)" stroke="var(--btn-ol)" stroke-width="4"/><rect x="4" y="28" width="52" height="33" rx="14" fill="var(--lock-body)" stroke="var(--btn-ol)" stroke-width="4"/><rect x="10" y="33" width="24" height="6.500" rx="3.250" fill="#fff" opacity=".6"/><circle cx="30" cy="43.500" r="5.500" fill="var(--btn-ol)"/><path d="M30 46v9" stroke="var(--btn-ol)" stroke-width="5" stroke-linecap="round"/></g>`;
/* a 3D cardboard box; open ones have a hole with eyes peeking out */
function shade(hex,k){ // k>0 lighter, k<0 darker (own helper for the book colours)
  const n=parseInt(hex.slice(1),16); const f=v=>Math.round(k>=0?v+(255-v)*k:v*(1+k)); const r=f(n>>16),g=f((n>>8)&255),b=f(n&255);
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''); }
/* the subject book: glossy cover, rounded spine with ridges, pages and a ribbon, the NAME standing on the cover in 3D letters (own drawing; colour per subject from course.json) */
function BOX(s){
  const c=s.color||'#2E8BE6', c1=shade(c,.38), c2=shade(c,-.22), c3=shade(c,-.4), ex=shade(c,.55), gx='bk'+(gid++);
  const words=(s.name||'').split(' '), lines=words.length>1&&s.name.length>7?words:[s.name];
  const ar=s.rtl||/[\u0600-\u06FF]/.test(s.name||'');   /* an Arabic name (e.g. رياضيات of the Arabic Math book) needs the Arabic font and no letter-spacing, or its letters come apart (Marwa 2026-11-05) */
  const size=27;   /* ONE fixed name size on every cover (Marwa 2026-11-05): fits the longest word (7 letters, e.g. ENGLISH); long names wrap, never shrink or grow */
  const font=ar?'Baloo Bhaijaan 2':'Luckiest Guy', cy=90-(lines.length-1)*size*.5;
  const t=(k,w,dy,fill,stroke,sw,op)=>`<text x="119" y="${(cy+k*size*1.02+size*.34+dy).toFixed(1)}" text-anchor="middle"${ar?' direction="rtl"':''} font-family="${font}, sans-serif" font-weight="${ar?800:400}" letter-spacing="${ar?0:(size*.03).toFixed(1)}" font-size="${size.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" opacity="${op}">${w}</text>`;
  const txt=lines.map((w,k)=>t(k,w,0,'#fff','#fff',ar?0:size*.045,1)).join('')   /* name: plain white, no shadow, in the middle of the cover */;
  const lock = s._st==='locked'?`<g transform="translate(98 100) scale(.85)">${PADLOCK}</g>`:'';
  const soon = s._st==='soon'?`<g><rect x="62" y="136" width="116" height="30" rx="15" fill="rgba(110,60,10,.6)"/><text x="120" y="158" text-anchor="middle" font-family="Luckiest Guy, sans-serif" font-size="22" fill="#fff">Soon</text></g>`:'';
  const bi=s.book||'blue';   // the book picture (Marwa's own art, app/data/books/<colour>.png); the name stands on its cover
  return `<svg viewBox="0 0 200 210" aria-hidden="true"><defs>
  <linearGradient id="${gx}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${shade(c,.8)}"/></linearGradient></defs>
  <filter id="${gx}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
  <rect x="2" y="12" width="196" height="186" rx="44" fill="rgba(50,20,0,.6)" filter="url(#${gx}f)"/>   <!-- soft shadow round the edges (left, right, sides), not under the book -->
  <image class="bkimg" href="data/books/${bi}.png" x="2" y="6" width="196" height="202" preserveAspectRatio="xMidYMid meet"/>
  ${txt}${soon}${lock}
  </svg>`;
}
const ICON = {
  home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  map:'<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',
  stop:'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.5" height="14" rx="1.5"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.5"/></svg>',
  restart:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>',
  slow:'<svg viewBox="0 0 24 24"><path d="M3 15c0-4 3.5-7 8-7s8 3 8 7z"/><circle cx="20" cy="13" r="2.4"/><rect x="5" y="15" width="3" height="3" rx="1"/><rect x="14" y="15" width="3" height="3" rx="1"/></svg>',
  fast:'<svg viewBox="0 0 24 24"><path d="M3 15l3-5h9l4 5z"/><circle cx="7.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
  grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>',
  road:'<svg viewBox="0 0 24 24"><path d="M7 21c0-5 10-5 10-10S7 8 7 3"/><path d="M7 12v.1M17 17v.1"/></svg>',
  exam:'<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12l2 2 4-4M9 18h6"/></svg>',
  arcs:'<svg viewBox="0 0 24 24"><text x="12" y="8" text-anchor="middle" textLength="23" lengthAdjust="spacingAndGlyphs" font-size="9" font-weight="700" font-family="sans-serif" style="fill:currentColor;stroke:none">5 6 7 10</text><path d="M3 11c0 6 3.500 10 9 10s9-4 9-10"/><path d="M7 11c0 4 2 6.500 5 6.500s5-2.500 5-6.500"/><path d="M11 11c0 1.500.4 2.300 1 2.300s1-.8 1-2.300"/></svg>',
  book:'<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z"/><path d="M12 6v13"/></svg>',
  abc:'<svg viewBox="0 0 24 24"><path d="M3 18l4-11 4 11M4.5 14h5"/><path d="M14 7v11h3.5a2.7 2.7 0 0 0 0-5.5H14m0 0h3a2.7 2.7 0 0 0 0-5.5h-3"/></svg>',
  quiz:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9v.4"/><path d="M12 17.2v.1"/></svg>',
  hint:'<svg viewBox="0 0 24 24"><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.9 1.1.9 1.9V17h5.8v-.8c0-.8.3-1.4.9-1.9A6.5 6.5 0 0 0 12 2.5z"/><rect x="9" y="18.3" width="6" height="2.6" rx="1.3"/></svg>',
  sound:'<svg viewBox="0 0 24 24"><path d="M3 9.5h4l5-4.5v14l-5-4.5H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  kid:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4.5"/><path d="M3.5 21c.8-4.4 4.2-7 8.5-7s7.7 2.6 8.5 7"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  pencil:'<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.8L16 4.4a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8z"/><path d="M4 20l4.8-1.2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="#fff"><rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6"/></svg>'
};


/* picture look (theme part 3): png cut-outs of objects have no frame; people / nature pictures keep the photo frame. The words are in data/pic-frame.json. */
let PFRE=null;
function markPf(i){ if(!PFRE||!i||i.tagName!=='IMG') return; const f=(i.getAttribute('src')||'').split('/').pop().replace(/\.\w+$/,'').replace(/^[0-9a-z]{1,2}-(?=[a-z])/i,''); i.classList.toggle('pf',PFRE.test(f)); }
document.addEventListener('load',e=>{ const i=e.target; if(i&&i.tagName==='IMG'&&i.naturalWidth) i.style.setProperty('--ar',i.naturalWidth/i.naturalHeight); markPf(i); },true);   // --ar = the picture's own shape: the frame hugs it (frame.css)
fetch('data/pic-frame.json').then(r=>r.ok?r.json():null).then(j=>{ if(!j) return; PFRE=new RegExp('(^|-)('+[...(j.people||[]),...(j.nature||[])].join('|')+')(s)?(-|$)','i'); document.querySelectorAll('img').forEach(markPf); }).catch(()=>{});

/* ONE voice at a time: whatever is being read (lesson recording, word, question, exam) stops the moment the child goes somewhere else */
function stopVoice(){ try{ if(typeof stopAll==='function') stopAll(); if(typeof vStop==='function') vStop(); if(typeof gramStop==='function') gramStop(); if(typeof nahwStop==='function') nahwStop(); if(typeof explainStop==='function') explainStop(); if(typeof mathStop==='function') mathStop(); if(typeof dstoryStop==='function') dstoryStop(); }catch(e){} }   // gramStop: a running grammar animation stops too (it went on reading in the background into the next lesson)
/* ---------- Motion helpers ---------- */
/* light motion: times and ease come from theme.css (--t-pop, --t-fade); small scale, no bouncing */
const TM=(n,d)=>{ const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)); return isFinite(v)?v:d; };
function pop(t,o={}){ if(anim) G.from(t,{scale:.85,opacity:0,y:8,duration:TM('--t-pop',.22),ease:'power2.out',stagger:.03,clearProps:'transform,opacity',...o}); }
function fadeIn(t){ if(anim&&G) G.fromTo(t,{opacity:0},{opacity:1,duration:TM('--t-fade',.18),ease:'power1.out',clearProps:'opacity'}); }
function blink(svg){
  if(!anim||!svg) return; const lids=svg.querySelectorAll('.lid');
  const go=()=>{ if(!svg.isConnected) return; G.to(lids,{attr:{transform:'scale(1 1)'},duration:.08,yoyo:true,repeat:1,onComplete:()=>G.delayedCall(2+Math.random()*3,go)}); };
  G.delayedCall(1+Math.random()*2,go);
}
function putCar(node,mood){ node.innerHTML=CAR(mood); blink(node.querySelector('svg')); return node; }
document.addEventListener('pointerdown',e=>{ const b=e.target.closest('.pill:not(.tab),.rb,.box'); if(!b) return; blip(520,.05); hideHint();   // tabs never squash: their height is fixed (RULES tabs), a touch-scroll sends pointercancel, not pointerup
  if(anim){ G.killTweensOf(b,'scaleX,scaleY'); G.to(b,{scaleX:1.1,scaleY:.88,duration:.08}); } });
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{ if(anim) $$('.pill:not(.tab),.rb,.box').forEach(b=>{ if(b._gsap&&b._gsap.scaleX!==1) G.to(b,{scaleX:1,scaleY:1,duration:.7,ease:'elastic.out(1.1,.35)'}); }); }));

/* ---------- Sounds ---------- */
/* ONE speaker (Web Audio) for every sound in the app: effects, letters, words, reading, celebrations.
   iPad/iPhone: after the screen locks or another app is used, the old speaker can stay mute (sometimes
   while it even says "running"). So when the app is hidden all sounds stop, and on the next tap the old
   speaker is thrown away and a new one is made inside that tap (see unlockSound below). */
const SND={ctx:null,stale:false};
// decode a sound file; a file that is not a sound (an Arabic slot not recorded yet) only rejects here: the browser's own second promise is caught, so no script error
const decodeSnd=(ctx,b)=>new Promise((ok,no)=>{ const p=ctx.decodeAudioData(b,ok,no); if(p&&p.catch) p.catch(()=>{}); });
const wakeCtx=c=>{ try{ const p=c.resume(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} };
function newSpeaker(){ try{ if(SND.ctx&&SND.ctx.state!=='closed') SND.ctx.close(); }catch(e){}
  try{ SND.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ SND.ctx=null; } return SND.ctx; }
function ac(){ const c=SND.ctx&&SND.ctx.state!=='closed'?SND.ctx:newSpeaker(); if(c&&c.state!=='running') wakeCtx(c); return c; }
function tone(f,type,vol,len,slide){ const c=ac(); if(!c) return; const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(f*slide,t+len*.8);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(g).connect(c.destination); o.start(t); o.stop(t+len+.02); }
const blip=(f=520,v=.06)=>tone(f,'sine',v,.14,1.8);
function chime(step=0){ const b=[659,784,988,1175][step%4]; tone(b,'triangle',.12,.6); tone(b*2,'sine',.05,.5); tone(b*3,'sine',.03,.4); }
const whoosh=()=>tone(300,'sine',.07,.55,4.5);
function honk(){ [[0,.12],[.18,.2]].forEach(([d,l])=>setTimeout(()=>{ tone(392,'square',.035,l); tone(494,'square',.035,l); },d*1000)); }

/* ---------- Confetti ---------- */
const fx=$('#fx'), ctx=fx.getContext('2d'); let bits=[], fxOn=false;
function confetti(n=140){
  if(calm) return; const d=devicePixelRatio||1; fx.width=innerWidth*d; fx.height=innerHeight*d;
  const cols=['#FFCB2E','#2E8BE6','#43A82A','#EF4B3C','#8A5BE0','#F57F28'];
  for(let i=0;i<n;i++) bits.push({x:fx.width*Math.random(),y:-20*d-Math.random()*fx.height*.4,vx:(Math.random()-.5)*3*d,vy:(2+Math.random()*3)*d,
    r:Math.random()*6.3,vr:(Math.random()-.5)*.3,w:(8+Math.random()*8)*d,h:(4+Math.random()*4)*d,c:cols[i%cols.length],d});
  if(!fxOn){fxOn=true;requestAnimationFrame(tick);}
}
function tick(){ ctx.clearRect(0,0,fx.width,fx.height); bits=bits.filter(b=>b.y<fx.height+30*b.d);
  bits.forEach(b=>{ b.x+=b.vx+Math.sin(b.y/40)*.8*b.d; b.y+=b.vy; b.r+=b.vr; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.r); ctx.fillStyle=b.c; ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h); ctx.restore(); });
  if(bits.length) requestAnimationFrame(tick); else { fxOn=false; ctx.clearRect(0,0,fx.width,fx.height); } }

/* ---------- Hints: small handwritten note + drawn arrow, placed in the emptiest spot.
   Each hint shows at most HINT_MAX times on this device, then never again. ---------- */
/* HOW OFTEN (Ahmed 2026-12-04): a note is shown ONCE per question type / template for the whole app (the child only has to learn what to do in that type), and comes back only after a pause
   (default 3 days). The map note ("Tap here to start!") shows once, the first time the app is ever opened, and never again. Per child, stored on the device as {key: last-shown time}.
   Dashboard settings win over these defaults: ESET.hints = { on:true, repeatDays:3, mapOnce:true } (js/coins.js loads ESET from api/settings). */
const hintCfg=()=>{ const h=(typeof ESET!=='undefined'&&ESET&&ESET.hints)||{}; return { on:h.on!==false, days:(typeof h.repeatDays==='number'&&h.repeatDays>=0)?h.repeatDays:3, mapOnce:h.mapOnce!==false }; };
let hintT=0, hintTarget=null, hintTw=null, HC={};
try{ HC=JSON.parse(localStorage.getItem('zoom-hints')||'{}')||{}; }catch(e){}
{ let mig=0; Object.keys(HC).forEach(k=>{ if(typeof HC[k]==='number'){ HC[k]=Date.now(); mig=1; } }); if(mig){ try{ localStorage.setItem('zoom-hints',JSON.stringify(HC)); }catch(e){} } }   // older counts: they have seen it already
const hintKid=()=>{ try{ return (typeof wlGet==='function'&&wlGet('es.kid',null))||''; }catch(e){ return ''; } };
const hintSlot=key=>/^map$/.test(key)?key:hintKid()+'|'+key;   // the map note is for the device (the first time the app is ever opened), the others per child
function hintDue(key){ const c=hintCfg(); if(!c.on) return false; const t=HC[hintSlot(key)]; if(!t) return true; if(key==='map'&&c.mapOnce) return false; return Date.now()-t>=c.days*86400000; }
const OBST='.gamelogo,.hello .car,.note .in,.box .cube,.box .name,.stop .pop,.tab,.dash,.rb,.hud,.sign,.track,.vthumb,.vimg,.vword,.vmeaning,.pill,#lesson button,#lesson img,#lesson .qask,#lesson .alask,#lesson .altx,#lesson .qhead,#lesson .qword,#lesson .ws,#lesson .lhead,#lesson .qdots,#lesson .qmcell,#lesson .qmb,#lesson .ws .lt,#lmeta,#lessonTitle,#lessonMeta,.l-head .track';   // the note and its arrow stand in EMPTY space: never over a word, picture or button (Ahmed 2026-12-03)
// the usual guide notes when a lesson gives none (Ahmed 2026-12-03: the small arrows + notes had disappeared from lessons and questions)
const HINT_DEF={read:['Tap here and listen!','اضغط هنا واسمع!'],choose:['Tap the right answer!','اضغط على الإجابة الصح!'],vocabPick:['Pick a picture!','اختار صورة'],vocabWrite:['Now you write it!','اكتب الكلمة حرف حرف'],write:['Tap here and write!','اضغط هنا واكتب!']};
function showHint(target, text, delay=900, key=text, group=false){   // group: the note points at a WHOLE set of choices from a little further away, no pop on one of them (Ahmed 2026-12-04: it always pointed at choice 1, which is usually wrong)
  if(!text&&HINT_DEF[String(key).split(':')[0]]) text=HINT_DEF[String(key).split(':')[0]][typeof isAr==='function'&&isAr()?1:0];
  clearTimeout(hintT); if(!target||!text||!hintDue(key)) return;
  hintT=setTimeout(()=>{
    if(!target.isConnected || target.closest('[hidden]') || $('.overlay:not([hidden])')) return;
    if(!hintDue(key)) return; HC[hintSlot(key)]=Date.now(); try{ localStorage.setItem('zoom-hints',JSON.stringify(HC)); }catch(e){}
    const box=$('#hint'), note=$('#hintText'), svg=$('#hintArrow'), r=(()=>{ const b=target.getBoundingClientRect(); if(!group) return b; const ks=[...target.querySelectorAll('.qch,.qmn')].filter(e=>e.getClientRects().length); if(!ks.length) return b; const u=ks.map(e=>e.getBoundingClientRect()); const L=Math.min(...u.map(x=>x.left)),T=Math.min(...u.map(x=>x.top)),R=Math.max(...u.map(x=>x.right)),B=Math.max(...u.map(x=>x.bottom)); return {left:L,top:T,right:R,bottom:B,width:R-L,height:B-T}; })(), W=innerWidth, H=innerHeight;
    note.textContent=text; note.dir=/[\u0600-\u06FF]/.test(text)?'rtl':'ltr'; box.hidden=false; svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML='';
    note.classList.remove('tight'); let nw=note.offsetWidth, nh=note.offsetHeight; const cx=r.left+r.width/2, cy=r.top+r.height/2;
    const obs=$$(OBST).filter(o=>!o.closest('[hidden]')&&o.getClientRects().length&&o!==target&&!target.contains(o)&&!o.contains(target)).map(o=>{ const b=o.getBoundingClientRect(); return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height,wt:o.matches('.tab,.tabs *,.hud,#lmeta,#lmeta *,.qdots,.rb,.dash,#lessonTitle,#lessonMeta,.track')?80:o.tagName==='IMG'?8:40,img:o.tagName==='IMG'}; }).filter(R=>R.width*R.height<W*H*.5);   // the tabs and the page row weigh most: a note over them hides the way on
    const ov=(x,y,R)=>Math.max(0,Math.min(x+nw,R.right)-Math.max(x,R.left))*Math.max(0,Math.min(y+nh,R.bottom)-Math.max(y,R.top));
    const inR=(px,py,R)=>px>R.left&&px<R.right&&py>R.top&&py<R.bottom;
    // the arrow ends at the EDGE of the target (it used to end inside it, over the word)
    const gap=group?16:8;
    const edge=(sx,sy)=>{ const dx=sx-cx, dy=sy-cy, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, t=Math.min(Math.abs(ux)>1e-3?(r.width/2+gap)/Math.abs(ux):1e9, Math.abs(uy)>1e-3?(r.height/2+gap)/Math.abs(uy):1e9); return [cx+ux*t, cy+uy*t]; };
    const search=()=>{ let best=null; const cands=[]; [30,55,90,140].forEach(g=>cands.push([r.left-g-nw,cy-nh/2],[r.right+g,cy-nh/2],[cx-nw/2,r.top-g-nh],[cx-nw/2,r.bottom+g],
      [r.left-g-nw,r.top-g-nh],[r.right+g,r.top-g-nh],[r.left-g-nw,r.bottom+g],[r.right+g,r.bottom+g]));
        cands.forEach(([x,y],i)=>{ const ox=x, oy=y; x=Math.max(8,Math.min(W-nw-8,x)); y=Math.max(72,Math.min(H-nh-8,y));
      const sx=Math.max(x,Math.min(x+nw,cx)), sy=Math.max(y,Math.min(y+nh,cy)), [ex,ey]=edge(sx,sy), L=Math.hypot(ex-sx,ey-sy);
      let hit=ov(x,y,r); obs.forEach(R=>hit+=ov(x,y,R)); let s=ov(x,y,r)*80+Math.abs(ox-x)+Math.abs(oy-y); obs.forEach(R=>s+=ov(x,y,R)*R.wt);
      for(let k=1;k<12;k++){ const px=sx+(ex-sx)*k/12, py=sy+(ey-sy)*k/12; obs.forEach(R=>{ if(inR(px,py,R)) s+=R.img?250:900; });   /* an arrow may pass over a picture, never over words or buttons */ if(inR(px,py,r)) s+=900; }
      if(L<24) s+=3000; s+=L*7+i;   // a short clear arrow
      if(!best||s<best.s) best={x,y,s,hit}; }); return best; };
    let best=search();
    if(best.hit>0){ note.classList.add('tight'); nw=note.offsetWidth; nh=note.offsetHeight; const b2=search(); if(b2.s<best.s) best=b2; else { note.classList.remove('tight'); nw=note.offsetWidth; nh=note.offsetHeight; } }   // no empty place for the note: a narrow two-line note fits the gaps (Ahmed 2026-12-03: notes never cover anything)

    const {x,y}=best;
    note.style.left=x+'px'; note.style.top=y+'px';
    const sx=Math.max(x,Math.min(x+nw,cx)), sy=Math.max(y,Math.min(y+nh,cy));
    const [ex,ey]=edge(sx,sy), dx=ex-sx, dy=ey-sy, L=Math.hypot(dx,dy)||1;
    const bend=Math.min(24,L/5), mx=(sx+ex)/2-dy/L*bend, my=(sy+ey)/2+dx/L*bend, ang=Math.atan2(ey-my,ex-mx), h=13;
    if(L>14) svg.innerHTML=`<path d="M${sx} ${sy}Q${mx} ${my} ${ex} ${ey}"/><path d="M${ex-h*Math.cos(ang-.5)} ${ey-h*Math.sin(ang-.5)}L${ex} ${ey}L${ex-h*Math.cos(ang+.5)} ${ey-h*Math.sin(ang+.5)}"/>`;
    hintTarget=target;
    if(anim){
      G.fromTo(note,{scale:.5,opacity:0,rotation:-2},{scale:1,opacity:1,rotation:-2,duration:.45,ease:'back.out(2)'});
      const p=svg.querySelector('path'); if(p){ const len=p.getTotalLength();
        G.fromTo(p,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:.5,delay:.15,ease:'power2.out'});
        G.fromTo(svg.lastChild,{opacity:0},{opacity:1,duration:.2,delay:.6}); }
      if(!group) hintTw=G.to(target,{scale:1.07,duration:.55,yoyo:true,repeat:-1,ease:'sine.inOut',delay:.7});
    }
    setTimeout(()=>{ if(hintTarget===target) hideHint(); },7000);
  },delay);
}
function hideHint(){ clearTimeout(hintT); $('#hint').hidden=true; if(hintTw){ hintTw.kill(); hintTw=null; if(hintTarget&&anim) G.to(hintTarget,{scale:1,duration:.2}); } hintTarget=null; }
addEventListener('resize',hideHint);

/* ---------- Popups ---------- */
function spinRays(o){ if(anim){ const r=$('.rays',o); G.killTweensOf(r); G.fromTo(r,{rotation:0,opacity:0,scale:.4},{rotation:360,duration:24,ease:'none',repeat:-1}); G.to(r,{opacity:1,scale:1,duration:.5}); } }
function message(title,text,art){
  hideHint(); const o=$('#msg'); $('#msgTitle').textContent=title; $('#msgText').textContent=text; $('#msgArt').innerHTML=art||'';
  const car=$('#msgArt .car'); if(car) blink(car.querySelector('svg'));
  o.hidden=false; spinRays(o);
  if(anim){ G.from('#msgTitle',{scale:0,duration:.5,ease:'back.out(2.4)'}); G.from('#msgArt',{scale:0,rotation:-20,duration:.6,delay:.1,ease:'back.out(2)'});
    G.from('#msgText,#msgOk',{y:30,opacity:0,duration:.4,delay:.25,stagger:.1}); }
}
$('#msgOk').addEventListener('click',()=>{ $('#msg').hidden=true; });
$('#msg').addEventListener('click',e=>{ if(e.target.id==='msg') $('#msg').hidden=true; });

/* ---------- Stars (kept on this tablet) ---------- */
let STARS={}; try{ STARS=JSON.parse(localStorage.getItem('zoom-stars')||'{}')||{}; }catch(e){}
const total=()=>Object.values(STARS).reduce((a,o)=>a+Object.keys(o).length,0);
const lessonStars=id=>STARS[id]?Object.keys(STARS[id]).length:0;
// lessons the child has opened (kept on this device): the map's car stands after the last lesson opened or earned, not only after finished ones
let OPENED={}; try{ OPENED=JSON.parse(localStorage.getItem('zoom-opened')||'{}')||{}; }catch(e){}
const markOpened=id=>{ if(!OPENED[id]){ OPENED[id]=1; try{ localStorage.setItem('zoom-opened',JSON.stringify(OPENED)); }catch(e){} } setLast(id); };
// where the child last was, per subject: the lesson, and the book page when she came in through a page sign (the map's car stops there)
let LAST={}; try{ LAST=JSON.parse(localStorage.getItem('zoom-last')||'{}')||{}; }catch(e){}
const subjKey=()=>(typeof SUBJECT!=='undefined'&&SUBJECT&&(SUBJECT.id||SUBJECT.name))||'';
function setLast(id,p){ LAST[subjKey()]=p?{id,p}:{id}; try{ localStorage.setItem('zoom-last',JSON.stringify(LAST)); }catch(e){} }
const lessonTouched=l=>!!(l&&(OPENED[l.id]||lessonStars(l.id)>0));
const lessonParts=m=>(m&&m.tabs&&m.tabs.length)||3;   // a lesson with fewer tabs has fewer stars to earn (subject.json lesson "tabs")
// the lesson the map points at: the furthest one touched (opened or starred) while it is unfinished, else the one after it; nothing touched yet = the first
function curLessonOf(list){ const L=list.filter(l=>l.file); if(!L.length) return null; const lt=LAST[subjKey()], lm=lt&&L.find(l=>l.id===lt.id); if(lm) return lm; let f=-1; L.forEach((l,i)=>{ if(lessonTouched(l)) f=i; });
  if(f<0) return L[0]; return lessonStars(L[f].id)>=lessonParts(L[f])&&L[f+1]?L[f+1]:L[f]; }
function paintHud(){ $$('[data-hud]').forEach(h=>h.innerHTML=`<span class="ic">${STAR(true)}</span><span>${total()}</span>`); if(typeof coinPaint==='function') coinPaint(); }
// THE tab names (inventory 2026-11-21): ONE table. bar = English tab-bar name, part = name in PARTS/TABNAME when it differs, ar = Arabic tab-bar name, rpAr/rpEn = names in the problem-report form, icon = tab icon.
const TABDEF={read:{bar:'Lesson',ar:'الدرس',icon:'book',rpAr:'الدرس',rpEn:'Lesson'},words:{bar:'Vocabulary',ar:'كلمات',icon:'abc',rpAr:'الكلمات',rpEn:'Vocabulary'},quiz:{bar:'Questions',ar:'أسئلة',icon:'quiz',rpAr:'أسئلة الكتاب',rpEn:'Book questions'},workbook:{bar:'Assignments',part:'PTS',ar:'كتاب التقييمات',icon:'quiz',rpAr:'كتاب التقييمات',rpEn:'Assessments'},booklet:{bar:'Booklet',ar:'كُتيب',icon:'quiz',rpAr:'الكُتيب',rpEn:'Booklet'},grammar:{bar:'Grammar',ar:'القواعد',icon:'hint',rpAr:'القواعد',rpEn:'Grammar'}};
// THE tab names per subject family (Ahmed 2026-11-21), order = tab order. Map key and slots use the same names.
const TABNAMES={ar:{read:'الدرس',words:'الكلمات',quiz:'أسئلة الكتاب',workbook:'كتاب التقييمات',booklet:'الكتيب',grammar:'القواعد'},
  mar:{read:'الدرس',words:'الكلمات',quiz:'هيا نتدرب',workbook:'كتاب التقييمات',booklet:'الكتيب',grammar:'القواعد'},
  en:{read:'Lesson',words:'Vocabulary',quiz:"Book's Questions",workbook:"Assessments' Book",booklet:'Booklet',grammar:'Grammar'},
  math:{read:'Lesson',words:'Vocabulary',quiz:'Exercise',workbook:"Assessments' Book",booklet:'Booklet',grammar:'Grammar'}};
const tabName=k=>{ const id=(typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.id)||''; const f=id==='math-ar'?'mar':/^math/.test(id)?'math':(typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.rtl)?'ar':'en'; return TABNAMES[f][k]; };
const PARTS=Object.entries(TABDEF).map(([k,d])=>[k,d.part||d.bar]);   // names go through tr() when shown

// the star waits until the last sound of the lesson / question has finished (no overlap), at most 6 s
const _awP={};
function award(id,part){ if(typeof ctAward==='function'&&ctAward(id)) return;   // the custom test (js/custom-test.js) earns no stars: it only says well done
  if(part==='read'&&typeof SUBJECT!=='undefined'&&SUBJECT&&/^math/.test(SUBJECT.id)){ if((STARS[id]&&STARS[id][part])||_awP[id]) return; _awP[id]=1; setTimeout(()=>{ delete _awP[id]; },20000); }   // Math listening lesson: ONE star, once; replaying the audio never gives it again
  const t0=Date.now(), busyNow=()=>{ try{ return !!(vs.src||(player&&player.run)||speechSynthesis.speaking); }catch(e){ return false; } };
  const wait=()=>{ if(busyNow()&&Date.now()-t0<6000) return setTimeout(wait,150); setTimeout(()=>awardNow(id,part),Date.now()-t0>400?250:0); }; setTimeout(wait,250); }   // short first pause: a sound that was only just started is not playing yet
function awardNow(id,part){
  const isNew=!(STARS[id]&&STARS[id][part]);
  STARS[id]=STARS[id]||{}; STARS[id][part]=1; try{ localStorage.setItem('zoom-stars',JSON.stringify(STARS)); }catch(e){}
  honk(); hideHint();
  const after=()=>{ if(isNew){ paintHud(); paintTabs(); if(anim) G.fromTo('#hudLesson .ic',{scale:1.7},{scale:1,duration:.8,ease:'elastic.out(1.2,.35)'}); chime(3); }
    setTimeout(()=>levelUp(id,isNew),350); };
  if(!anim){ after(); return; }
  const s=el('div','bigstar',STAR(true)); document.body.append(s);
  const r=s.getBoundingClientRect(), t=$('#hudLesson .ic').getBoundingClientRect();
  const dx=t.left+t.width/2-(r.left+r.width/2), dy=t.top+t.height/2-(r.top+r.height/2), sc=t.width/r.width;
  confetti(110); chime(0);
  G.timeline({onComplete:()=>{ s.remove(); after(); }})
    .fromTo(s,{scale:0,rotation:-200},{scale:1.15,rotation:10,duration:.6,ease:'back.out(2.2)'})
    .to(s,{scale:1,rotation:0,duration:.25})
    .to(s,{scaleX:1.12,scaleY:.9,duration:.12,yoyo:true,repeat:3})
    .add(whoosh)
    .to(s,{x:dx,y:dy,scale:sc,rotation:360,duration:.75,ease:'power2.in'});
}
function levelUp(id,isNew){
  const o=$('#levelUp'), t=$('#lvlTitle'); const word=tr(isNew?'Great!':'Super!'); t.textContent=word; t.dataset.t=word; const lvlBtn=(id,ic,w)=>{ const b=$('#'+id); b.innerHTML=`<i class="bic">${ICON[ic]}</i><span>${tr(w)}</span>`; };   // a small picture beside each word: the child understands by the shape (Ahmed 2026-12-04)
  lvlBtn('lvlAgain','restart','Again'); lvlBtn('lvlMap','map','Map'); lvlBtn('lvlNext','next','Next');
  $('#slots').innerHTML=PARTS.filter(([p])=>{ const t=$('.tab[data-tab="'+p+'"]'); return t?!t.hidden:(LESSON&&LESSON.tabs?LESSON.tabs.includes(p):['read','words','quiz'].includes(p)); }).map(([p,l0])=>{ const l=tabName(p)||(typeof TABAR!=='undefined'&&isAr()&&TABAR[p==='workbook'?'Assignments':l0])||tr(l0); return `<button class="slot" data-p="${p}" aria-label="Go to ${l}">${STAR(false)}${STARS[id]&&STARS[id][p]?`<span class="on" style="position:absolute;inset:0">${STAR(true)}</span>`:''}<span class="lbl">${l}</span></button>`; }).join('');
  { const order=$$('#slots .slot').map(x=>x.dataset.p), at=order.indexOf(tab), nx=at>=0?order[at+1]:null; const nb=$('#lvlNext'); nb.hidden=false; nb.dataset.p=nx||''; nb.classList.toggle('rtl',typeof isAr==='function'&&isAr()); }   // Next = the tab after the one just finished (none after the last)
  { const sl=$('#slots'), n=sl.children.length; sl.style.setProperty('--n',n); sl.classList.toggle('n3',n<=3); sl.classList.toggle('many',n>3); }
  putCar($('#lvlCar'),'wow'); o.hidden=false; spinRays(o);
  if(!anim) return;
  G.from('#lvlTitle',{scale:0,rotation:-8,duration:.55,ease:'back.out(2.4)'});
  G.from('#slots .slot',{scale:0,duration:.35,stagger:.08,delay:.15,ease:'back.out(2)'});
  $$('#slots .on').forEach((s,i)=>G.fromTo(s,{scale:2.6,y:-160,opacity:0,rotation:-120},{scale:1,y:0,opacity:1,rotation:0,duration:.6,ease:'bounce.out',delay:.6+i*.45,onStart:()=>chime(i)}));
  G.fromTo('#lvlCar',{y:0},{y:-16,duration:.28,yoyo:true,repeat:5,ease:'power1.out',delay:.5});
  G.from('#levelUp .btns',{y:40,opacity:0,duration:.4,delay:.9});
  G.delayedCall(.7+$$('#slots .on').length*.45,()=>confetti(150));
}
$('#lvlAgain').addEventListener('click',()=>{ $('#levelUp').hidden=true; if(tab==='words'){ vs.i=0; vTeach(); } else if(tab==='read'&&LESSON&&LESSON.layout==='nahw'&&typeof nahwRestart==='function') nahwRestart(); else if(inQ()) showQuiz(0); else playFrom(0); });
$('#lvlMap').addEventListener('click',()=>{ $('#levelUp').hidden=true; openMap(); });
$('#lvlNext').addEventListener('click',()=>{ const p=$('#lvlNext').dataset.p; $('#levelUp').hidden=true; if(p){ switchTab(p); return; }
  // the last tab of a lesson: Next = the next lesson of this subject (the same Next button in every subject), the map when there is none (Ahmed 2026-12-07)
  const L=SUBJECT&&SUBJECT.lessons||[], i=L.findIndex(x=>LESSON&&x.id===LESSON.id), m=i>=0?L[i+1]:null; if(m) openLesson(m); else openMap(); });
// each star (and its name) opens that part of the lesson: Lesson, Vocabulary or Questions
$('#slots').addEventListener('click',e=>{ const s=e.target.closest('.slot'); if(!s) return; $('#levelUp').hidden=true; switchTab(s.dataset.p); });
$('#levelUp').addEventListener('click',e=>{ if(!e.target.closest('button')){ $('#levelUp').hidden=true; if(tab==='read') showHint(rd.words[0]&&rd.words[0].el, LESSON.hints&&LESSON.hints.word, 400,'word'); } });

/* ---------- State ---------- */
let COURSE=null, SUBJECT=null, LESSON=null;
/* ---------- Arabic subject: SUBJECT.rtl (course.json) makes the TEXT Arabic (class .ar on the screen; text blocks run right to left, css/arabic.css); the layout and button places stay the same as every subject; numbers are ١٢٣ ---------- */
const AR_UI={'Models':'تقييمات','Tests':'اختبارات','Test':'اختبار','Tool':'أداة','Tools':'أدوات','Booklet':'كُتيب','Map key':'مفتاح الخريطة','Revision':'مراجعة','Previous':'السابق','Next':'التالي','Lesson':'الدرس','Vocabulary':'الكلمات','Questions':'الأسئلة','Read':'اسمع','Continue':'كمّل','Pause':'وقّف','Restart':'من الأول','Slow':'بطيء','Normal':'عادي',
  'Help':'ساعدني','Listen':'اسمع','Teach':'علّمني','Write':'اكتب','Stop':'وقّف','Listen!':'اسمع!','Read with me!':'اقرأ معي!','Your turn! Write it.':'دورك! اكتب الكلمة','Tap and write!':'اضغط واكتب!',
  'Great!':'ممتاز!','Super!':'رائع!','Again':'تاني','Next':'التالي','Map':'الخريطة','Nice!':'تمام!','Unit':'الوحدة','Soon':'قريبًا','Book':'الكتاب','Loading...':'لحظة...','Coming soon!':'قريبًا!','Soon!':'قريبًا!','Oops!':'أوبس!','Primary 1':'الصف الأول','Term 1':'الترم الأول'};
const isAr=()=>!!(SUBJECT&&SUBJECT.rtl);
const ptsName=()=>isAr()?'كتاب التقييمات':(SUBJECT&&/^math/.test(SUBJECT.id)?'PTS':'Assessments');   // the Workbook: languages call it Assessments
const tr=s=>(s==='PTS'?tabName('workbook'):s==='Booklet'?tabName('booklet'):null)||(SUBJECT&&SUBJECT.labels&&SUBJECT.labels[s])||(s==='PTS'?ptsName():isAr()&&AR_UI[s]||s);   // a subject can rename tabs / signs with "labels" in its subject.json (English OL: Book's questions, Performance book)
// Arabic letters come with their marks (a letter + fatha/damma/kasra/sukun/shadda = one glyph); other text is split per character
const AR_MARKS='\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED';
function glyphs(s){ if(!/[\u0600-\u06FF]/.test(s)) return [...s]; const out=[]; for(const ch of s){ if(new RegExp('['+AR_MARKS+']').test(ch)&&out.length) out[out.length-1]+=ch; else out.push(ch); } return out; }
const arBase=g=>g.replace(new RegExp('['+AR_MARKS+'\\u0640\\u200d]','g'),'');
const sameLetter=(a,b)=>{ const n=c=>arBase(c).replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase().replace(/ß/g,'s').normalize('NFD').replace(/[\u0300-\u036f]/g,''); return n(a)===n(b); };   // Latin accents/umlauts fold too (German: a=ä, o=ö, u=ü, s=ß; Ahmed 2026-12-09)
const num=n=>isAr()?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(n);
// the direction of the subject's screens is set ONCE, here: languages left-to-right, Arabic right-to-left (course.json "rtl").
// Everything inside follows it (logical css: inline-start/end); only parts that must keep their place say direction:ltr themselves (page/question arrows, the lesson road).
function subjDir(){ const ar=isAr(); ['map','lesson','exam','ctest'].forEach(s=>{ const e=$('#'+s); if(!e) return; e.dir='ltr'; e.lang=ar?'ar':'en'; e.classList.toggle('ar',ar); }); }   // (#ctest = the custom test builder, Easy Study only)
function setLook(t){ const sj=(typeof SUBJECT!=='undefined'&&SUBJECT)?SUBJECT.id:''; const k=(t==='booklet'||t==='workbook')?'booklet':'school'; const v=sj?sj+'-'+k:''; if(v) document.documentElement.dataset.look=v; else delete document.documentElement.dataset.look; }   // book look = subject + which printed book the tab belongs to (theme.css BOOK LOOKS)
/* barSync (Ahmed 2026-12-26, Easy Study): the browser/system bar colour = the colour the screen's top/bottom edge fades into (--bar-top), set as <meta theme-color>. One token, no per-device measurements. Easy Words keeps its own colour. */
function barSync(){ try{ const R=document.documentElement; if(R.dataset.theme==='words') return; const e=document.createElement('i'); e.style.color='var(--bar-top)'; R.appendChild(e); const c=getComputedStyle(e).color.match(/[\d.]+/g).map(Number); e.remove(); const hex='#'+[0,1,2].map(i=>Math.round(c[i]).toString(16).padStart(2,'0')).join('');
  let m=document.querySelector('meta[name=theme-color]'); if(!m){ m=document.createElement('meta'); m.name='theme-color'; document.head.appendChild(m); } if(m.content!==hex) m.content=hex; }catch(e){} }
function show(id){ if(id!=='lesson') setLook(''); stopVoice(); if(id!=='subjects') subjDir(); { const sj=(id!=='subjects'&&id!=='welcome'&&typeof SUBJECT!=='undefined'&&SUBJECT)?SUBJECT.id:''; [document.documentElement,document.body].forEach(e=>{ e.dataset.view=id; e.dataset.subj=sj; }); } ['welcome','subjects','map','lesson','exam','ctest'].forEach(s=>{ const e=$('#'+s); if(e) e.hidden=s!==id; }); hideHint(); if(typeof appNav==='function') appNav(id); fadeIn('#'+id); barSync(); }
$$('[data-icon]').forEach(b=>b.innerHTML=ICON[b.dataset.icon]);
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>b.dataset.go==='map'?openMap():openSubjects()));

/* ---------- Loading screen (shown while data, pictures or sounds load) ---------- */
let busyN=0;
function busy(on,text){ busyN=Math.max(0,busyN+(on?1:-1)); const b=$('#loading'); if(!b) return;
  if(text) $('#loadingText').textContent=text;
  // 2026-12-03 (Ahmed: the loading screen kept flashing): a short wait (< 0.45 s) never shows it. The screen is put up at once but see-through
  // (it still stops double taps) and only shows if the wait goes on. The first splash (already showing) stays as it is.
  clearTimeout(busy.t);
  if(busyN>0){ const up=!b.hidden&&b.style.display!=='none'&&+getComputedStyle(b).opacity>.5; b.hidden=false; b.style.display='grid';
    if(!up){ b.style.opacity=0; busy.t=setTimeout(()=>{ if(busyN) b.style.opacity=1; },450); } }
  else { b.style.opacity=0; busy.t=setTimeout(()=>{ if(!busyN){ b.hidden=true; b.style.display='none'; } },300); } }

/* ---------- Sound unlock: Safari (iPad/iPhone) only lets sound start from a tap,
   so on the first taps we wake up both the speaker (Web Audio) and the talking voice. ---------- */
let unlocked=false;
const SILENT_WAV='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
// whenSound(fn): run fn (it starts a sound by itself) now if the browser already allowed sound (a tap happened); else at the FIRST tap (Safari / iPad: no sound before a touch)
const SOUNDQ=[];
function whenSound(fn){ if(unlocked) fn(); else SOUNDQ.push(fn); }
function unlockSound(){
  if(SND.stale){ SND.stale=false; newSpeaker(); try{ speechSynthesis.cancel(); }catch(e){} }   // back from lock / another app: a fresh speaker
  try{ const c=ac(); if(c){ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); } }catch(e){}
  if(!unlocked||SND.wokeAt!==SND.ctx){ SND.wokeAt=SND.ctx;   // a tiny silent normal-audio play also wakes the phone's sound for the page
    try{ const a=new Audio(SILENT_WAV); a.volume=0; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
  try{ if('speechSynthesis' in window && !unlocked){ const u=new SpeechSynthesisUtterance('.'); u.volume=0.01; u.rate=2; speechSynthesis.speak(u); speechSynthesis.getVoices(); } }catch(e){}
  unlocked=true;
  while(SOUNDQ.length){ const f=SOUNDQ.shift(); try{ f(); }catch(e){} }   // the sounds that waited for the first tap
}
['pointerdown','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlockSound,{capture:true}));
if('speechSynthesis' in window){ try{ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices(); }catch(e){} }

// leaving (screen lock, another app): stop every sound and mark the speaker old; coming back: try to wake it, the next tap makes a new one
function sleepSound(){ SND.stale=true;
  try{ if(typeof player!=='undefined'&&player.run){ pausePlay(); readRail(); } }catch(e){}
  try{ if(typeof vStop==='function') vStop(); }catch(e){}
  try{ speechSynthesis.cancel(); }catch(e){}
  try{ if(SND.ctx&&SND.ctx.state==='running') SND.ctx.suspend(); }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) return sleepSound(); if(SND.ctx&&SND.ctx.state!=='closed') wakeCtx(SND.ctx); });
addEventListener('pagehide',sleepSound);
addEventListener('pageshow',e=>{ if(e.persisted) SND.stale=true; });

/* ===== THE PHONE KEYBOARD: ONE place for every screen (Marwa 2026-11-06: the account form shook while scrolling and the keyboard hid the field / the word / the Help bulb).
   While the keyboard is open: --kb = its height and body.kb-open; the screens (except the lesson, which lifts the word itself in js/wordslots.js) end right above it
   (css/base.css), so their own scroll reaches every field; the page itself never slides under the keyboard (pinned at the top, but never during the child's finger drag,
   which was the shaking); a text box the child / parent taps scrolls smoothly into the room above the keyboard. */
const KB={h:0,touch:false};
function kbRoom(){ const vv=window.visualViewport, H=document.documentElement.clientHeight||innerHeight; if(!vv) return null;   // the page height without the keyboard (iPhone keeps it; innerHeight may follow the keyboard)
  return {top:vv.offsetTop,bottom:vv.offsetTop+vv.height,kb:Math.max(0,Math.round(H-vv.height-vv.offsetTop)),H}; }
function kbPin(){ if(!KB.touch&&(scrollY||document.documentElement.scrollTop)) scrollTo(0,0); }
// 2026-12-07 (Ahmed: leaving the app for another app and coming back made the bottom lesson tabs vanish): the phone keyboard can only be open while a text box is focused.
// After coming back, the phone may report a stale/short viewport or miss the keyboard-closed event, which left body.kb-open / ws-typing stuck (they hide the bottom bar).
const kbEditing=()=>{ const t=document.activeElement; return !!(t&&t.matches&&t.matches('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=""],[contenteditable="true"]')); };
function kbResume(){ if(kbEditing()) return; KB.h=0; document.documentElement.style.removeProperty('--kb'); document.body.classList.remove('kb-open','ws-typing','ws-tight'); if(typeof wsKeep==='function') wsKeep(); kbPin(); }
function kbSync(){ const R=kbRoom(); if(!R) return; const h=(R.kb>120&&kbEditing())?R.kb:0;
  if(h!==KB.h){ KB.h=h; document.documentElement.style.setProperty('--kb',h+'px'); document.body.classList.toggle('kb-open',!!h); if(h) setTimeout(kbShow,60); }
  kbPin(); }
// the text box being written in stands in the room above the keyboard (its label too), scrolled smoothly inside its own screen
function kbField(t){ return t&&t.matches&&t.matches('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select')&&!['vin','qin','qxin'].includes(t.id); }
function kbShow(){ const t=document.activeElement; if(!kbField(t)) return; const R=kbRoom(); if(!R) return;
  let sc=t.parentElement; while(sc&&sc!==document.body){ const o=getComputedStyle(sc).overflowY; if((o==='auto'||o==='scroll')&&sc.scrollHeight>sc.clientHeight+1) break; sc=sc.parentElement; }
  if(!sc||sc===document.body) return;
  const box=(t.closest('label,.wl-field')||t).getBoundingClientRect(), r=t.getBoundingClientRect(), cr=sc.getBoundingClientRect();
  const top=Math.max(R.top,cr.top)+12, bottom=Math.min(R.bottom,cr.bottom)-16;
  let d=0; if(r.bottom>bottom) d=r.bottom-bottom; else if(box.top<top) d=box.top-top;
  if(Math.abs(d)>2) sc.scrollTo({top:sc.scrollTop+d,behavior:calm?'auto':'smooth'}); }   // an exact place (called again while it slides, it never overshoots)
if(window.visualViewport){ visualViewport.addEventListener('resize',kbSync); visualViewport.addEventListener('scroll',kbSync); }
addEventListener('scroll',()=>{ if(KB.h) kbPin(); },{passive:true});
{ const back=()=>{ kbResume(); if(!KB.touch) scrollTo(0,0); [60,350,900].forEach(t=>setTimeout(kbResume,t)); };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ const t=document.activeElement; if(kbEditing()&&t.blur) t.blur(); } else back(); });
  addEventListener('pageshow',back); addEventListener('focus',back); }
document.addEventListener('touchstart',()=>{ KB.touch=true; },{passive:true,capture:true});
document.addEventListener('touchend',()=>{ KB.touch=false; setTimeout(kbPin,30); },{passive:true,capture:true});
document.addEventListener('touchcancel',()=>{ KB.touch=false; },{passive:true,capture:true});
document.addEventListener('focusin',e=>{ if(kbField(e.target)) [80,350,700].forEach(t=>setTimeout(()=>{ kbSync(); kbShow(); },t)); });

/* ONE Help (lightbulb) button for the whole app (Ahmed 2026-11-16): every place builds it with helpBtn(); its size is the --hlp-box / --hlp-icon tokens in theme.css (one rule at the end of qlayout.css) */
function helpBtn(cls,label){ const b=el('button',cls||'qhelpb',ICON.hint); b.setAttribute('aria-label',label||'Help'); return b; }
;
/* ===== js/lib.js ===== */
/* LIBRARY — plays the sounds Ahmed records/uploads in the audio library (Cloudflare Worker "easystudy-recorder") straight away.
   The library keeps, per recording, the file it replaces in the app (path, under data/), optional "alt" extra paths and "parts"
   (one recording of several syllables, cut here at the pauses). The app asks for a tiny list of what exists (the manifest), then
   fetches only the sound being played; each sound has its own versioned address, so the browser keeps it. If the library cannot be
   reached, or a sound is not in it, the file shipped inside the app is used. Works for any language: it only matches paths. */
const tokMs=(n,d)=>{ const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)); return v>0?v:d; };   // a timing token from theme.css (milliseconds)
const LIB = { url:'https://easystudy-recorder.marwasleem.workers.dev', man:null, at:0, idx:{}, bufs:{}, groups:{}, tries:0 };

function libIndex(man){
  const idx={};
  Object.entries(man||{}).forEach(([id,m])=>{
    if(!m||!m.ts) return;
    if(m.parts&&m.parts.length) m.parts.forEach((p,i)=>{ idx[p]={id,ts:m.ts,part:i,n:m.parts.length,mute:m.mute}; });
    else [m.path].concat(m.alt||[]).forEach(p=>{ if(p&&!/^grp:/.test(p)) idx[p]={id,ts:m.ts,mute:m.mute}; });
  });
  return idx;
}
/* Requests to the library are kept to a minimum: the list (manifest) is saved on the device and used as is; it is asked for again only
   when the child moves to another screen (libNav) and the last check is older than LIB_EVERY, never in the middle of a question.
   Each sound has a versioned address; its bytes are kept on the device (Cache Storage) and downloaded again only when its number changes. */
const LIB_EVERY=60000;
try{ const s=JSON.parse(localStorage.getItem('es-libman2')||'null'); if(s&&s.man){ LIB.man=s.man; LIB.idx=libIndex(s.man); LIB.at=s.at||0; } }catch(e){}
function libRefresh(){   // one small request for the list, in the background; later sounds use the new list
  if(LIB.pending) return LIB.pending;
  LIB.pending=Promise.race([fetch(LIB.url+'/pub/active',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw 0; return r.json(); }),new Promise((_,no)=>setTimeout(no,2500))])
    .then(m=>{ libSplitsLoad(); LIB.man=m; LIB.idx=libIndex(m); LIB.tries=0; try{ localStorage.setItem('es-libman2',JSON.stringify({man:m,at:Date.now()})); }catch(e){} }).catch(()=>{ LIB.tries++; })
    .finally(()=>{ LIB.at=Date.now(); LIB.pending=null; });
  return LIB.pending;
}
/* SPLITS applied from the library («طبّق التقسيمة»): {ar:{<id>:{word,parts:[text]}}}. A word of an Arabic lesson with an applied split gets those syllables at once;
   a syllable that already has a file keeps it, a new one points at syl-ar/<codepoints>.mp3 (silent until it is recorded/uploaded and the library lists it). */
try{ LIB.splits=JSON.parse(localStorage.getItem('es-libsplit')||'null'); }catch(e){}
function libSplitsLoad(){ fetch(LIB.url+'/pub/splits',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{ if(d){ LIB.splits=d; try{ localStorage.setItem('es-libsplit',JSON.stringify(d)); }catch(e){} } }).catch(()=>{}); }
function libSplitFix(vocab){
  const S=LIB.splits&&LIB.splits.ar; if(!S||!vocab) return;
  const byWord={}; Object.values(S).forEach(x=>{ if(x&&x.word&&x.parts&&x.parts.length) byWord[x.word]=x.parts; });
  vocab.forEach(v=>{ const np=byWord[v.word]; if(!np||!v.parts||!/syl-ar|words\//.test(JSON.stringify(v.parts)+JSON.stringify(v.audio||''))) return;
    const old={}; v.parts.forEach(p=>{ if(p.audio) old[p.t]=p.audio; }); const a=typeof v.audio==='object'&&v.audio?v.audio.word:v.audio, hx=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-');
    const ref=JSON.stringify(v.parts)+JSON.stringify(v.audio||''), pm=/"([^"]*?)(?:syl-ar\/|arabic\/)/.exec(ref), pre=pm?pm[1]:'../../';   // fixPaths may already have made the paths absolute: keep the same prefix
    v.parts=np.map(t=>t.trim()===''?{t}:{t,audio:old[t]||(np.length===1&&a?a:pre+'syl-ar/'+hx(t)+'.mp3')}); });
}
function libSync(){
  if(LIB.man) return LIB.pending||Promise.resolve();   // a saved list exists: use it, no waiting, no request
  if(LIB.tries>=2&&Date.now()-LIB.at<60000) return Promise.resolve();   // library down: don't make every sound wait
  return libRefresh();
}
function libNav(){ if(Date.now()-LIB.at>LIB_EVERY) libRefresh(); }
async function libBytes(url){   // sound bytes: from the device when kept, else downloaded once and kept
  try{ if(self.caches){ const c=await caches.open('es-lib'), hit=await c.match(url); if(hit) return hit.arrayBuffer();
    const r=await fetch(url); if(!r.ok) throw 0; c.put(url,r.clone()).catch(()=>{}); return r.arrayBuffer(); } }catch(e){}
  const r=await fetch(url); if(!r.ok) throw 0; return r.arrayBuffer();
}

const libPath=url=>{ const m=/(?:^|\/)data\/(.+?)(?:\?.*)?$/.exec(url||''); return m?decodeURIComponent(m[1]):null; };

/* ---- clean-up that the import step used to do: cut silence at both ends, even out the loudness ---- */
function libPCM(buf){ const d=buf.getChannelData(0); if(buf.numberOfChannels<2) return d.slice(); const o=new Float32Array(d.length);
  for(let c=0;c<buf.numberOfChannels;c++){ const x=buf.getChannelData(c); for(let i=0;i<o.length;i++) o[i]+=x[i]/buf.numberOfChannels; } return o; }
function libFrames(d,sr){ const f=Math.round(sr*.01), n=Math.floor(d.length/f), db=new Float32Array(n);
  for(let i=0;i<n;i++){ let s=0; for(let k=i*f;k<(i+1)*f;k++) s+=d[k]*d[k]; db[i]=10*Math.log10(s/f+1e-12); } return {db,f}; }
function libMake(ctx,d,sr,a,b){   // samples a..b -> trimmed, normalised AudioBuffer
  const {db,f}=libFrames(d.subarray(a,b),sr); let s=0,e=db.length-1;
  while(s<e&&db[s]<-45) s++; while(e>s&&db[e]<-45) e--;
  const from=Math.max(0,a+(s-5)*f), to=Math.min(d.length,a+(e+6)*f); if(to-from<sr*.08) return null;
  const out=new Float32Array(to-from+Math.round(sr*.04)); let pk=0,sq=0,n=0;
  for(let i=from;i<to;i++){ out[i-from]=d[i]; const v=Math.abs(d[i]); if(v>pk) pk=v; if(v>.01){ sq+=d[i]*d[i]; n++; } }
  const rms=n?Math.sqrt(sq/n):.1, g=Math.min(.1/rms,.9/(pk||1),8); for(let i=0;i<out.length;i++) out[i]*=g;
  const r=ctx.createBuffer(1,out.length,sr); r.copyToChannel(out,0); return r;
}
function libCut(d,sr,n){   // find n sounds separated by pauses; several thresholds are tried until the count matches
  let pk=0; for(let i=0;i<d.length;i++){ const v=Math.abs(d[i]); if(v>pk) pk=v; }
  const off=-20*Math.log10(pk||1), {db,f}=libFrames(d,sr);
  for(const th of [-35,-40,-30,-45,-25]) for(const pause of [.30,.22,.40,.15,.5]){
    const segs=[]; let st=-1,quiet=0; const minQ=Math.round(pause/.01);
    for(let i=0;i<=db.length;i++){
      const loud=i<db.length&&db[i]+off>th;
      if(loud){ if(st<0) st=i; quiet=0; } else if(st>=0){ quiet++; if(quiet>=minQ||i===db.length){ const end=i-quiet+1; if(end-st>=8) segs.push([st,end]); st=-1; quiet=0; } }
    }
    if(segs.length===n) return segs.map(([a,b])=>[Math.max(0,(a-6)*f),Math.min(d.length,(b+6)*f)]);
  }
  return null;
}
// the sound for a file of the app from the library, or null (then the app's own file is used)
async function libBuffer(url,ctx){
  const path=libPath(url); if(!path) return null;
  await libSync(); const e=LIB.idx[path]; if(!e) return null;
  if(e.mute) return ctx.createBuffer(1,1,22050);   // a ready sound switched off in the library: silence
  const key=path+'@'+e.ts; if(LIB.bufs[key]) return LIB.bufs[key];
  LIB.bufs[key]=(async()=>{
    try{
      const raw=await libBytes(`${LIB.url}/pub/a/${e.id}?v=${e.ts}`).then(b=>decodeSnd(ctx,b));
      const d=libPCM(raw), sr=raw.sampleRate;
      if(e.part==null) return libMake(ctx,d,sr,0,d.length);
      const gk=e.id+'@'+e.ts+'#'+e.n; if(!LIB.groups[gk]) LIB.groups[gk]=libCut(d,sr,e.n);
      const segs=LIB.groups[gk]; return segs?libMake(ctx,d,sr,segs[e.part][0],segs[e.part][1]):null;
    }catch(err){ return null; }
  })();
  const b=await LIB.bufs[key]; if(!b) delete LIB.bufs[key]; return b;
}


/* SENTENCES WITH VARIABLES — en-shared/q/index.json lists entries {path,template,params,vals}; their own mp3 is NOT shipped. The sentence is built here from
   pieces said once: the template's fixed parts (en-shared/t) and each value (en-shared/v), played one after the other. A recording of the whole
   sentence in the library (same path) still wins. A new combination needs no new file. */
const COMP={map:null};
async function composeMap(url){
  if(!COMP.map) COMP.map=(async()=>{ const m={};
    try{ const base=(url.match(/^(.*?\/)data\//)||['',''])[1]; const d=await (await fetch(base+'data/en-shared/q/index.json')).json();
      const T={}; d.templates.forEach(t=>T[t.id]=t);
      d.entries.forEach(e=>{ const t=T[e.template]; if(t&&t.parts&&e.vals) m[e.path]=t.parts.map(x=>x.path||e.vals[x.v]); }); }catch(e){}
    try{ const base=(url.match(/^(.*?\/)data\//)||['',''])[1]; const d=await (await fetch(base+'data/audio-compose.json')).json(); Object.assign(m,d.map||{}); }catch(e){}   // audio-compose.json: any path -> the library clips it is built from (equations = number + plus/minus/equals clips; same sentence = one clip)
    return m; })();
  return COMP.map;
}
async function composeFiles(url){ const p=libPath(url); if(!p) return null;
  const m=await composeMap(url); const l=m[p]; if(!l) return null;
  return l.map(f=>url.replace(/data\/.+?(\?.*)?$/,'data/'+f)); }

/* APP UPDATES — index.html carries APP_V (set when the app is published, see sync.sh); version.json says the newest. When the child moves
   to another screen the app quietly checks (a small file), and reloads itself on the home screen, where nothing can be lost
   (never during a question or while sound plays). On a local copy without APP_V nothing happens. */
const APPV={at:0,newer:false,ready:false};
async function appNav(screen){
  libNav(); const c=navigator.serviceWorker&&navigator.serviceWorker.controller; try{ c&&c.postMessage('nav'); }catch(e){}   // 'nav' also makes sw.js check for a newer version in the background
  if(!window.APP_V||!/^https?:/.test(location.protocol)) return;
  if(!APPV.newer&&Date.now()-APPV.at>LIB_EVERY){ APPV.at=Date.now();
    try{ const v=await (await fetch('version.json',{cache:'no-cache'})).json(); if(v&&v.v&&v.v!==window.APP_V){ APPV.newer=true; try{ c&&c.postMessage('sync'); }catch(e){} } else if(v&&v.v) sessionStorage.removeItem('es.vtry'); }catch(e){} }
  appSwap();
}
// the newer version is shown on the home screen, where nothing can be lost (never during a question or while sound plays). With the app kept on the device
// (sw.js) the new files are downloaded in the background first: the page waits for the message 'es-updated' (the whole new copy is on the device) and then
// swaps with no loading wait. Without sw.js (or a local copy) it reloads as soon as a newer version is seen.
function appSwap(){
  if(!window.APP_V||!(APPV.newer||APPV.ready)) return;
  if(navigator.serviceWorker&&navigator.serviceWorker.controller&&!APPV.ready) return;
  // 2026-12-03 (Ahmed: after the home page showed, the loading screen came back again and again): the newer version is NEVER swapped in
  // in front of the child. It is swapped while the app is in the background (hidden), so the next look at the app is already new.
  if(document.visibilityState!=='hidden'){ APPV.wait=true; return; }
  // at most 2 reloads in a row for an update: if the new page still is not there, the app simply goes on with this one (2026-11-07)
  let n=0; try{ n=+sessionStorage.getItem('es.vtry')||0; sessionStorage.setItem('es.vtry',n+1); }catch(e){ n=9; } if(n>=2) return;
  location.reload();
}
// at the start, behind the loading screen: a newer version is fetched first, then the page reloads ONCE (loading screen -> new app), instead of opening the old app and swapping later
async function freshFirst(){
  const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(!window.APP_V||!c||!/^https?:/.test(location.protocol)) return false;
  try{ if(sessionStorage.getItem('es.fresh')==='1'){ sessionStorage.removeItem('es.fresh'); return false; } }catch(e){ return false; }
  const r=await new Promise(ok=>{ const ch=new MessageChannel(); ch.port1.onmessage=m=>ok(m.data); try{ c.postMessage('fresh',[ch.port2]); }catch(e){ ok('same'); } setTimeout(()=>ok('same'),4000); });   // 2026-12-03: at most 4 s behind the loading screen (was 27 s); a slower update shows next time
  if(r!=='new') return false;
  try{ sessionStorage.setItem('es.fresh','1'); }catch(e){ return false; }
  location.reload(); return true;
}
// sw.js tells the page when the whole new version is on the device ('es-updated') and how far keeping everything for no-internet use has got ('es-sync')
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data; if(!d) return;
  if(d.type==='es-sync'){ window.ES_SYNC=d; dlBar(d); }
  if(d.type==='es-updated'&&d.v&&window.APP_V&&d.v!==window.APP_V){ APPV.ready=true; appSwap(); } });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&APPV.wait) appSwap(); });
// after sw.js is registered: asks for a check now, and (where the browser allows) for checks while the app is closed and when the connection comes back
// WHICH FILES THIS DEVICE KEEPS (2026-12-17, Ahmed): the files of the subjects the children on this device use (every child's curriculum + the chosen one); sw.js downloads those, and when a child's
// curriculum is changed in the settings (currSave) or a child is added (wlSet es.kids) it is told again, fetches the new subject's files and drops the ones nobody needs any more.
function swNeed(){ try{ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(!c||typeof currPlan!=='function'||typeof CURR==='undefined'||!CURR) return;
  const ps=(typeof kids==='function'?kids():[]).map(k=>k&&k.curr).filter(Boolean), cp=currPick(); if(cp) ps.unshift(cp);   // the chosen child's curriculum first: its files are downloaded first
  const set=new Set(); ps.forEach(p=>{ const pl=currPlan(p); if(pl) pl.subjects.forEach(s=>set.add(s)); });
  try{ if(termOn('t2')){ [...set].forEach(s=>set.add('t2:'+s)); set.add('t2'); } }catch(e){}   // Term 2 visible: its files are kept on the device too, so the switch also works offline (js/terms.js)
  c.postMessage({type:'need',list:[...set]}); }catch(e){} }
// the percentage of keeping the app on the device (2026-12-17): a thin strip at the bottom while the files come (the first time on this device, or when a new subject's files are fetched after a curriculum change). Updates of a few files stay silent.
function dlBar(d){ try{ let done=false; try{ done=localStorage.getItem('es.dl')==='1'; }catch(e){}
  const el=document.getElementById('dlbar');
  if(d.phase==='ready'){ try{ localStorage.setItem('es.dl','1'); localStorage.removeItem('es.dlp'); }catch(e){} if(el) el.remove(); return; }
  if(d.phase==='idle'||d.phase==='library'){ return; }
  if(d.phase==='wait'&&(done||!(window.__dlPct||+localStorage.getItem('es.dlp'))) ){ if(el) el.remove(); return; }   // stopped (no internet): shown only while the first full download is unfinished
  if(d.phase!=='wait'&&(!d.total||(done&&d.total-d.done<20e6))){ return; }
  let pct=window.__dlPct||0; try{ pct=Math.max(pct,+localStorage.getItem('es.dlp')||0); }catch(e){}
  if(d.total) pct=Math.max(pct,Math.min(100,Math.floor(100*d.done/d.total))); window.__dlPct=pct; try{ localStorage.setItem('es.dlp',pct); }catch(e){}   // never goes backwards, also after the app was closed
  let b=el; if(!b){ b=document.createElement('div'); b.id='dlbar'; b.setAttribute('role','progressbar');
    b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:80;height:5px;background:rgba(40,24,10,.35);pointer-events:none';   // a thin line on the very bottom edge: covers no button, tab or content (Ahmed 2026-12-17)
    b.innerHTML='<div class="dlt" style="position:absolute;left:6px;bottom:7px;padding:1px 8px;border-radius:99px;background:rgba(40,24,10,.7);color:#fff;font:700 .62rem/1.4 system-ui,sans-serif;direction:rtl;white-space:nowrap"></div><i style="display:block;height:100%;width:0;background:#FFCB2E;transition:width .3s"></i>'; document.body.appendChild(b); }
  b.firstChild.textContent=(d.phase==='wait'?'مستني الإنترنت لإكمال تجهيز التطبيق ':'جاري تجهيز التطبيق للعمل بدون إنترنت ')+pct+'%'; b.querySelector('i').style.width=pct+'%'; }catch(e){} }
// OFFLINE ONLY IN THE INSTALLED APP (Ahmed 2026-12-25): sw.js (offline copy, sounds/pictures on the device, background sync) is registered ONLY when the page runs as the Home Screen / installed app.
// In a normal browser tab nothing is kept on the device and an old copy left by an earlier version is removed once. (esInstalled also tells the shell frame: rotshell.js copies navigator.standalone into the frame.)
function esInstalled(){ try{ return navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches); }catch(e){ return false; } }
function esSwStart(){ try{
  if(!('serviceWorker' in navigator)||!/^https?:/.test(location.protocol)) return;
  if(esInstalled()){ navigator.serviceWorker.register('sw.js').then(swKick).catch(()=>{}); return; }
  navigator.serviceWorker.getRegistrations().then(r=>{ if(!r.length) return; return Promise.all(r.map(x=>x.unregister())).then(()=>{ try{ if(window.caches) caches.keys().then(k=>k.forEach(n=>caches.delete(n))); indexedDB.deleteDatabase('es-data'); indexedDB.deleteDatabase('es-shell'); localStorage.removeItem('es.dl'); localStorage.removeItem('es.dlp'); }catch(e){} }); }).catch(()=>{});
}catch(e){} }
function swKick(reg){ try{ if(reg.sync) reg.sync.register('es-sync').catch(()=>{}); if(reg.periodicSync) reg.periodicSync.register('es-update',{minInterval:6*3600*1000}).catch(()=>{}); }catch(e){}
  setTimeout(()=>{ try{ const c=navigator.serviceWorker.controller||reg.active; swNeed(); if(c) c.postMessage('sync'); }catch(e){} },3000);   // not while the app is opening: the page's own files go first
  // a long download goes on in the background: while it is not finished, the page reminds sw.js every 20 s (a phone may stop it when idle)
  setInterval(()=>{ try{ if(localStorage.getItem('es.dl')==='1') return; const c=navigator.serviceWorker.controller; if(c&&(!window.ES_SYNC||window.ES_SYNC.phase!=='ready')) c.postMessage('sync'); }catch(e){} },20000); }   // only until the first complete download (es.dl); later checks cost one tiny request and happen at the start and at most every 10 minutes (sw.js)
// a connection that comes back: check at once
addEventListener('online',()=>{ try{ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(c) c.postMessage('sync'); }catch(e){} });

/* chipDrag: a word piece (order questions, explainer Try) can be TAPPED or DRAGGED onto the sentence line (Marwa 2026-11-03).
   A drag that ends on/near `target` = the same as a tap (b.click()); anywhere else = the piece goes back. The pager ignores these chips (book.js own list). */
function chipDrag(b,target,ok){
  b.style.touchAction='none';
  b.addEventListener('click',e=>{ if(b._skip){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  b.addEventListener('pointerdown',e=>{ if(e.button||b.disabled||b.classList.contains('used')||(ok&&!ok())) return; const sx=e.clientX, sy=e.clientY; let gh=null;
    const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy;
      if(!gh&&Math.hypot(dx,dy)>8){ const r=b.getBoundingClientRect(); gh=b.cloneNode(true); gh.classList.add('chipghost');
        Object.assign(gh.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,zIndex:999,pointerEvents:'none'}); document.body.append(gh); b.style.opacity=.35; }
      if(gh){ ev.preventDefault(); gh.style.transform=`translate(${dx}px,${dy}px) scale(1.06)`; } };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up);
      if(!gh) return; gh.remove(); b.style.opacity=''; b._skip=true; setTimeout(()=>b._skip=false,80);
      const t=typeof target==='function'?target():target, r=t&&t.getBoundingClientRect(), m=40;
      if(ev.type==='pointerup'&&r&&ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m){ b._skip=false; b.click(); b._skip=true; } };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); addEventListener('pointercancel',up); });
}
/* cardDrag: THE drag-a-number-card template (Ahmed 2026-12-21; math Try / Exercise: fill the number strip, put the cards in order).
   src = the card (HTML button or SVG group); label = the number shown on the dragged copy; targets() = the places it may land (elements);
   drop(target) -> true when right (the caller writes it into the place). A tap/click stays a working fallback (the caller keeps its own click listener). Wrong place / nowhere = the card stays. */
function cardDrag(src,label,targets,drop,ok){
  src.style.touchAction='none';
  src.addEventListener('click',e=>{ if(src._skip){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  src.addEventListener('pointerdown',e=>{ if(e.button||src.disabled||src.classList.contains('used')||(ok&&!ok())) return; const sx=e.clientX, sy=e.clientY; let gh=null, r0=null;
    const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy;
      if(!gh&&Math.hypot(dx,dy)>8){ r0=src.getBoundingClientRect(); gh=document.createElement('div'); gh.className='cdghost'; gh.textContent=label;
        Object.assign(gh.style,{position:'fixed',left:r0.left+'px',top:r0.top+'px',width:r0.width+'px',height:r0.height+'px',margin:0,zIndex:999,pointerEvents:'none'}); document.body.append(gh); src.style.opacity=.35; }
      if(gh){ ev.preventDefault(); gh.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`; } };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up);
      if(!gh) return; gh.remove(); src.style.opacity=''; src._skip=true; setTimeout(()=>src._skip=false,80);
      if(ev.type!=='pointerup') return; const m=24; let best=null, bd=1e9;
      (targets()||[]).forEach(t=>{ const r=t.getBoundingClientRect(); if(ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m){ const d=Math.hypot(ev.clientX-(r.left+r.right)/2,ev.clientY-(r.top+r.bottom)/2); if(d<bd){ bd=d; best=t; } } });
      if(best) drop(best); };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); addEventListener('pointercancel',up); });
}
;
/* ===== js/curriculum.js ===== */
/* CURRICULUM — which subjects and books this child sees (Marwa 2026-11-05).
   data/curriculum.json holds the types (عام / تجريبي / private) and the private schools; the parent's pick is saved as
   {type, school} (es.curr, or the child profile later). currApply() filters the loaded data ONCE (home subjects, lessons,
   tabs, map signs, tests); every screen then simply shows what is there. Questions of a hidden book are dropped in qLoad
   (currSets) and lesson.json tabs in openLesson (currTabs). Never test for a school or subject anywhere else. */
let CURR=null, CURR_ALL=null;
const TAB_BOOK={read:'school',words:'school',quiz:'school',grammar:'school',workbook:'workbook',booklet:'booklet'};
const SET_BOOK={book:'school',lesson:'school',bq:'school',workbook:'workbook',booklet:'booklet'};   // English AL sets: lesson = the Lesson tab, bq = Book's questions (both the school's own curriculum)
function currPick(){ try{ const p=JSON.parse(localStorage.getItem('es.curr')||'null'); return p&&p.type?p:null; }catch(e){ return null; } }
function currSave(p){ try{ localStorage.setItem('es.curr',JSON.stringify(p)); }catch(e){} if(typeof swNeed==='function') setTimeout(swNeed,0); }   // the device downloads the files of the chosen curriculum (lib.js swNeed)
// the plan of a pick: {subjects:[ids], books:Set}. A private school = its base type + its own subjects and books.
/* SCHOOLS THAT NEED PERMISSION (Ahmed 2026-11-19): the dashboard marks a school "needs permission" (settings schoolPerm[id], default = the school's own "perm" in curriculum.json).
   A student of such a school sees only the base curriculum (its ministry books) until the admin grants THAT student (children.sgrant on the server -> curr.grant = 1 on the device). */
function schoolNeedsPerm(id){ try{ const o=(typeof ESET!=='undefined'&&ESET&&ESET.schoolPerm)||{}; if(o[id]!=null) return !!o[id]; const s=CURR&&CURR.schools&&CURR.schools.find(x=>x.id===id); return !!(s&&s.perm); }catch(e){ return false; } }
const schoolLocked=p=>!!(p&&p.school&&schoolNeedsPerm(p.school)&&!p.grant);
// the id of the curriculum that really applies (the base type of a locked school) - Easy Words keeps its curriculum as one id
const currEff=p=>p?(p.school?(schoolLocked(p)?((((CURR&&CURR.schools)||[]).find(s=>s.id===p.school)||{}).base||p.type):p.school):p.type):null;
function currRefresh(p){ if(CURR_ALL||typeof EW!=='undefined') currApply(p); }
function currPlan(p){
  const C=CURR||{types:[],schools:[]}, sc0=p&&p.school&&C.schools.find(s=>s.id===p.school), sc=schoolLocked(p)?null:sc0,
    ty=C.types.find(t=>t.id===(sc0?sc0.base:p&&p.type))||C.types.find(t=>t.subjects);
  if(!ty) return null;
  return {type:ty, school:sc||null, subjects:[...ty.subjects,...((sc&&sc.subjects)||[])], books:new Set([...ty.books,...((sc&&sc.books)||[])])};
}
let PLAN=null;
// the private school of the child (null for general / experimental). A vocab word tagged "school":"<id>" (a word that exists only in that school's booklet, Ahmed 2026-11-15) shows only for a child of that school; untagged words = the ministry curriculum, for everyone.
function currSchoolId(){ try{ if(PLAN&&PLAN.school) return PLAN.school.id; const k=typeof kidNow==='function'&&kidNow(), c=(k&&k.curr)||currPick(); return (c&&c.school&&!schoolLocked(c))?c.school:null; }catch(e){ return null; } }
const vocabFor=list=>(list||[]).filter(v=>v&&(!v.school||v.school===currSchoolId()));
const bookOn=k=>!PLAN||PLAN.books.has(k);
const tabOn=t=>bookOn(TAB_BOOK[t]||'school');
const currTabs=ts=>ts&&ts.filter(tabOn);
const currSets=sets=>(sets||[]).filter(s=>bookOn(SET_BOOK[s.book||'book']||s.book));
/* ONE book unit = TWO lessons (German Kursbuch: each Modul carries two lesson numbers, Ahmed 2026-12-10). Both lessons read the same data folder (subject.json "src"); a lesson with "part":<its book number> keeps only the sets whose book badge says so (set.own, stamped by tools/lessons/de_badge.py from the number badge printed on the book page); a set with no badge (the school booklet) belongs to the first lesson ("partFirst"). */
const partSets=(m,sets)=>m&&m.part!=null?(sets||[]).filter(s=>s.own==null?!!m.partFirst:s.own===m.part):sets;
function currExams(sid,list){ if(!list) return list; const eb=(CURR&&CURR.examBooks&&CURR.examBooks[sid]); const out=list.filter(e=>bookOn(e.book||eb||'school')); return out.length?out:undefined; }
// one lesson of the map, as this curriculum sees it (null = the lesson belongs only to hidden books)
function currLesson(sid,l){
  const m={...l}; let had=0, kept=0;
  if(l.pages){ m.pages={}; Object.entries(l.pages).forEach(([t,v])=>{ had++; if(tabOn(t)){ m.pages[t]=v; kept++; } }); }
  if(l.tabs){ m.tabs=currTabs(l.tabs); if(!m.tabs.length) return null; }
  else if(had&&!kept) return null;
  if(l.exams) m.exams=currExams(sid,l.exams);
  return m;
}
// filter COURSE for the pick (or show everything when nothing is picked yet). Safe to call again after the pick changes.
function currApply(p){
  if(!CURR_ALL) CURR_ALL=COURSE.subjects.map(s=>({...s}));
  PLAN=p?currPlan(p):null;
  const order=PLAN?PLAN.subjects:CURR_ALL.map(s=>s.id);
  COURSE.subjects=order.map(id=>CURR_ALL.find(s=>s.id===id)).filter(Boolean).map(s0=>{
    const s={...s0}; if(!s0.lessons) return s;
    s.lessons=s0.lessons.map(l=>currLesson(s.id,l)).filter(Boolean);
    s.units=(s0.units||[]).map(u=>u.exams?{...u,exams:currExams(s.id,u.exams)}:u)
      .filter(u=>!(s0.lessons.some(l=>l.unit===u.unit)&&!u.exams&&!s.lessons.some(l=>l.unit===u.unit)));   // a unit whose lessons all belong to hidden books (English OL «Revision» = booklet only) is not on the map at all (Ahmed 2026-12-10)
    return s;
  });
  if(typeof SUBJECT!=='undefined'&&SUBJECT) SUBJECT=COURSE.subjects.find(s=>s.id===SUBJECT.id)||null;
}
;
/* ===== js/coins.js ===== */
/* COINS + ACCESS — who can open which subject / unit / lesson, the parent's coin wallet, the share sheet and the unlock popup
   (Marwa 2026-11-05, design: docs/coins-and-admin.md). Everything is driven by ONE settings object: data/settings.json, or the copy the
   admin dashboard (admin.html) saved on the server (api). accessOf() in core.js asks coinAccess() here.
   LOCAL-FIRST: wallet, unlocks and free picks live on this device; the server (Cloudflare Worker + D1) replaces only the store functions below.
   Accounts hooks: coinParent() / coinChild() read window.ACCOUNT / window.CHILD when the accounts code sets them ({id,...}); else 'local'. */
let ESET={coins:{enabled:false,shares:[]},items:{},access:{}};
const coinParent=()=>(window.ACCOUNT&&ACCOUNT.id)||'local';
const coinChild=()=>(window.CHILD&&CHILD.id)||'';
const CS=()=>ESET.coins||{};
/* WHATSAPP TEXTS (Ahmed 2026-12-10): every text the app pre-fills into a WhatsApp message is editable in the dashboard (التواصل > رسائل الواتساب, settings waTexts{perm,invite,school});
   the default below is used when the dashboard has nothing. {app} {link} {school} {who} {job} {tel} are replaced at the moment of sending; a text without {link} gets the link added at the end. */
const WA_DEF={perm:'برجاء السماح لى باستخدام المدرسة على {app} :\n{link}', invite:'اشتركوا لنا في التطبيق ده عشان الأولاد تستفيد\n{link}',
  school:'طلب إضافة مدرسة لتطبيق easy study\n\nاسم المدرسة: {school}\nاسم المسؤول: {who}\nوظيفة المسؤول: {job}\nرقم المسؤول: {tel}'};
function waText(key,v){ v=v||{}; const W=(typeof ESET!=='undefined'&&ESET&&ESET.waTexts)||{}; let t=typeof W[key]==='string'&&W[key].trim()?W[key]:WA_DEF[key];
  if(v.link!=null&&!/\{link\}/.test(t)) t=t.replace(/\s+$/,'')+'\n{link}';
  return t.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m); }
// the ONE place of fallback values for the dashboard settings (settings.json / admin dashboard always win, even 0): used only when a setting was never saved. Defaults = data/settings.json (Ahmed 2026-11-21 inventory).
const CDEF={lessonCost:3,dailyCap:20,shareCoins:1,shareMinSec:8,freeCount:1};
const CV=k=>CS()[k]!=null?+CS()[k]:CDEF[k];
const coinsOn=()=>!!CS().enabled;
const cGet=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } };
const cSet=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
/* SERVER (Marwa 2026-11-05: coins for EVERY share + a bigger bonus when a new parent registers from the link). When settings "api" is set
   (e.g. "/api", the Worker built in its own thread), the server is the truth: settings from GET api/settings, and every coin action is
   ALSO sent there; its answer {wallet, unlocked, freeused} replaces the copy on this device. No api / offline = this device only (as now).
   API contract: docs/coins-and-admin.md §5. Auth = window.ACCOUNT.token (set by the accounts code) as "Authorization: Bearer". */
const API=()=>ESET.api||'';
function apiCall(path,body){ if(!API()) return Promise.resolve(null);
  const h={'Content-Type':'application/json'}; if(window.ACCOUNT&&ACCOUNT.token) h.Authorization='Bearer '+ACCOUNT.token;
  return fetch(API()+path,{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined}).then(r=>r.ok?r.json():null).catch(()=>null); }
function apiTake(r){ if(!r) return; if(r.wallet) walletSave(r.wallet); if(r.unlocked) cSet(unlockKey(),r.unlocked); if(r.freeused) cSet(freeKey(),r.freeused); paintHud(); }
// the referral: a link shared by a parent ends in ?r=<code>; it is kept on this device (es.ref) and the accounts code sends it with the sign-up
try{ const r=new URLSearchParams(location.search).get('r'); if(r) localStorage.setItem('es.ref',JSON.stringify({code:r,at:Date.now()})); }catch(e){}
const refCode=()=>(cGet('es.ref',null)||{}).code||null;
const ESET_P=get(typeof SETTINGS_FILE!=='undefined'?SETTINGS_FILE:'data/settings.json').catch(()=>null).then(async d=>{
  ESET=d||ESET;   // no device copy: the real settings come from the server below
  if(ESET.api){ const s=await apiCall('/settings'); if(s&&s.coins) ESET={...s,api:ESET.api,whatsapp:s.whatsapp||ESET.whatsapp,adminEmail:s.adminEmail||ESET.adminEmail}; apiTake(await apiCall('/wallet'+(coinChild()?'?child='+encodeURIComponent(coinChild()):''))); }
  ESET.items=ESET.items||{}; ESET.coins=ESET.coins||{shares:[]};
  try{ if(typeof currRefresh==='function'&&typeof kidNow==='function'){ const k=kidNow(); currRefresh((k&&k.curr)||currPick()); } }catch(e){}   // the dashboard's school permission arrives with the settings
  if(typeof COURSE!=='undefined'&&COURSE){ paintHud(); if(!$('#subjects').hidden&&typeof drawSubjects==='function') drawSubjects(); else if(!$('#map').hidden&&typeof drawMap==='function') openMap(); }
});

/* ---------- store (this device) ---------- */
const unlockKey=()=>'es.unlocked';   // welcome.js swaps this key when the child changes (KID_KEYS), so it is per child already
const freeKey=()=>'es.freeused';   // per child too (welcome.js KID_KEYS)
function wallet(){ const k='es.wallet.'+coinParent(); let w=cGet(k,null);
  if(!w){ w={bal:0,hist:[],last:{}}; cSet(k,w); } return w; }
const walletSave=w=>cSet('es.wallet.'+coinParent(),w);
const coinBal=()=>wallet().bal;
function addUnlock(id,coins,kind){ const s=cGet(unlockKey(),[]); if(!s.includes(id)) s.push(id); cSet(unlockKey(),s); if(typeof subSeason==='function') subSeason();   // opened lessons end on 31 Aug too
  const w=wallet(); w.hist.push({k:kind,id,n:-coins,at:Date.now(),child:coinChild()}); w.bal-=coins; walletSave(w);
  apiCall('/unlock',{child:coinChild(),id,kind:kind==='unlock-unit'?'unit':'lesson'}).then(apiTake); }

/* ---------- where an item sits (for the free rules) ---------- */
// the subject of an id: 's:<subj>', 'u:<subj>:<unit>', 'l:<subj>-<folder>'
function subjOf(id){ if(!id) return null; const p=id.split(':'); if(p[0]==='s'||p[0]==='u') return COURSE.subjects.find(s=>s.id===p[1]);
  return COURSE.subjects.find(s=>s.lessons&&s.lessons.some(l=>'l:'+l.id===id)); }
function lessonOf(id){ const s=subjOf(id); return s&&s.lessons.find(l=>'l:'+l.id===id); }
const unitIdOf=(s,l)=>'u:'+s.id+':'+l.unit;

/* ---------- THE access rule ----------
   1. the admin's own state for this item (ESET.items[id].st = open | soon | locked) wins over everything (soon even when built)
   2. no content = soon
   3. coins off: the old rule (item "status" in the subject json, the free-trial rule in course.json "access")
   4. coins on: the free policy (ESET.access.free) decides; everything else is locked and costs coins (lesson or whole unit) */
function coinAccess(o,hasContent,id,idx,kind){
  const it=(id&&ESET.items[id])||{}, C=CS(), A=COURSE.access||{}, un=new Set(cGet(unlockKey(),[]));
  const cost=it.coins!=null?it.coins:o.coins!=null?o.coins:id&&id[0]==='l'?CV('lessonCost'):(A.coins||0);
  const out=st=>({st,coins:cost,kind:kind||(id&&id[0]==='l'?'lesson':'subject')});
  if(it.st==='soon') return out('soon');
  if(!hasContent) return out('soon');
  if(it.st==='open') return out('open');
  if(id&&promoOpen(un,id)) return out('open');
  if(id&&id[0]!=='s'&&typeof subOpen==='function'&&subOpen()) return out('open');   // a paid term (or the 24 h after the receipt) opens every lesson of this child
  if(it.st==='locked') return out('locked');
  if(!coinsOn()){ let st=o.status||'open';
    if(st==='open'&&!o.status&&A.enabled&&A.trial&&kind==='unit'&&idx>=(A.trial.units||1)) st='locked';
    return out(st); }
  if(!id||id[0]==='s') return out(o.status||'open');   // coins never lock a whole subject (the admin can, with items)
  return out(isFree(id,kind,idx)?'open':'locked');
}
// opened for this child: the item itself, or (promo codes) its whole unit, its whole subject, or '*' = every subject
function promoOpen(un,id){ if(un.has(id)||un.has('*')) return true; const s=id[0]==='s'?null:subjOf(id); if(!s) return false;
  if(un.has('s:'+s.id)) return true; const l=id[0]==='l'&&lessonOf(id); return !!(l&&un.has(unitIdOf(s,l))); }
const coinUnlocked=id=>promoOpen(new Set(cGet(unlockKey(),[])),id);
// the free policy for a new child: ESET.access.free = {mode, count, list}
//  first      = the first <count> built lessons of every subject
//  firstUnit  = the first <count> units of every subject
//  pick       = the child picks <count> lessons anywhere (tap a locked lesson -> open it free)
//  pickUnit   = the child picks <count> whole units anywhere
//  list       = only the lessons / units the admin listed (ids like l:arabic-u1l1, u:math:1)
function isFree(id,kind,idx){
  const F=(ESET.access&&ESET.access.free)||{mode:'first',count:CDEF.freeCount}, s=subjOf(id); if(!s) return true;
  const n=(F.per&&F.per[s.id]!=null&&F.per[s.id]!==''&&+F.per[s.id]>=0)?+F.per[s.id]:(+F.count||0);   // per-subject free count (dashboard) or the default
  if(kind==='unit'){ const ui=(s.units||[]).findIndex(u=>'u:'+s.id+':'+u.unit===id);
    if(F.mode==='firstUnit') return ui<n;
    if(F.mode==='pickUnit') return false;
    return true; }   // lesson modes never lock a whole unit: the locks sit on the lessons
  const l=lessonOf(id); if(!l) return true; const uid=unitIdOf(s,l);
  if(F.mode==='first'){ const built=s.lessons.filter(x=>x.file&&!x.hidden); return built.indexOf(l)<n; }
  if(F.mode==='list') return (F.list||[]).includes(id)||(F.list||[]).includes(uid);
  return true;   // unit modes: the unit decides (the map locks its lessons); pick: locked until picked
}
// free picks left; perSubject (Marwa 2026-11-05: the child picks ONE free lesson in EACH subject) counts the picks of this subject only
function freeLeft(){ return 0; }   // no more free picks (signup gift removed 2026-11-11)
/* ---------- coin pictures ---------- */
const COIN=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="16" fill="#C98A12" stroke="var(--btn-ol)" stroke-width="2.6"/><circle cx="20" cy="19" r="16" fill="#FFD23F" stroke="var(--btn-ol)" stroke-width="2.6"/><circle cx="20" cy="19" r="11" fill="none" stroke="#E0A419" stroke-width="2.4"/><path d="M20 12v14M16.5 15.5h5.5a2.5 2.5 0 0 1 0 5h-4a2.5 2.5 0 0 0 0 5H24" fill="none" stroke="#B57A0C" stroke-width="2.6" stroke-linecap="round"/><path d="M11 13a11 11 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></svg>`;
const SHAREIC='<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="6" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M8.200 10.900l7.600-3.800M8.200 13.100l7.600 3.800"/></svg>';
const CT=(ar,en)=>ar;   // credits, share and unlock popups are for the PARENT: always Arabic (Marwa 2026-11-05), whatever the subject; en kept for later

/* ---------- CREDITS (Marwa 2026-11-05: "credits", not coins; shown ONLY in the parent's account, not on the child's screens) ----------
   The HUD chip is gone: coinPaint only removes an old one. The balance lives in the children popup (welcome.js kidMenu -> creditBtn). */
function coinPaint(){ $$('.coinhud').forEach(c=>c.remove()); }
const CRED=n=>`${num(n)} ${CT('كريدت','credits')}`;
/* the parent popups (lock, get credits, subscribe) write every number with 0-9 and the word "Credits" in English (Ahmed 2026-11-20), whatever the subject */
const EN=n=>String(n).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const CRE=n=>`<bdi dir="ltr" class="cre">${EN(n)} ${+n===1?'Credit':'Credits'}</bdi>`;
const balLine=n=>`<div class="coinbig" dir="ltr"><span class="ic">${COIN}</span><b>${EN(n)}</b><span class="lab">Credits</span></div>`;

/* ---------- popups (one overlay of our own, the app's popup look) ---------- */
function coinPop(html,onOpen){
  let o=$('#coinPop'); if(!o){ o=el('div','overlay'); o.id='coinPop'; document.body.append(o); o.addEventListener('click',e=>{ if(e.target===o) coinDismiss(); }); }
  o.classList.remove('pro'); o.innerHTML=`<div class="rays"></div><div class="popup coinpop" role="dialog"><button class="rb popx" aria-label="Close" data-icon="close">${ICON.close}</button>${html}</div>`;
  $('.popx',o).addEventListener('click',coinDismiss); o.hidden=false; if(typeof spinRays==='function') spinRays(o);
  if(anim) G.from($('.popup',o),{scale:.6,opacity:0,duration:.35,ease:'back.out(2)'});
  if(onOpen) onOpen($('.popup',o));
}
// the same popup in the calm parent-area look (white card, flat buttons; css/account.css .pro)
function coinPopPro(html,onOpen){ coinPop(html,p=>{ p.parentNode.classList.add('pro'); if(onOpen) onOpen(p); }); }
const coinClose=()=>{ const o=$('#coinPop'); if(o) o.hidden=true; };
// the X / a tap outside a lock popup opened by lockGuard (a page of a locked lesson): back to the map
let lockBack=null;
const coinDismiss=()=>{ coinClose(); const f=lockBack; lockBack=null; if(f) f(); };
/* EVERY way into a lesson or one of its pages (map sign, page picker, deep link, resume, an Easy Words word) goes through here (Ahmed 2026-11-20).
   A locked lesson (or a lesson of a locked unit) does NOT open: the same locked popup (credits / term subscription) shows; unlocked -> resume() opens what was asked, closed -> the map. Returns true when blocked. */
function lockGuard(m,resume,isWords){
  if(!m||!m.id||m.testsOnly||!m.file&&!isWords) return false;
  const id='l:'+m.id; let st=coinAccess(m,true,id,0,'lesson').st;
  if(st==='open'&&!isWords&&typeof SUBJECT!=='undefined'&&SUBJECT&&SUBJECT.units&&!((ESET.items||{})[id]||{}).st&&!coinUnlocked(id)){
    const u=SUBJECT.units.find(x=>x.unit===m.unit);
    if(u&&coinAccess(u,true,'u:'+SUBJECT.id+':'+u.unit,SUBJECT.units.indexOf(u),'unit').st==='locked') st='locked'; }
  if(st!=='locked') return false;
  const back=()=>{ if(typeof openMap==='function') openMap(); };
  lockBack=back;
  lockTap('lesson',m,coinAccess(m,true,id,0,'lesson').coins,`<span class="jlockbig">${typeof LOCK!=='undefined'?LOCK:''}</span>`,()=>{ lockBack=null; if(resume) resume(); else back(); });
  return true;
}
const bigCoins=balLine;

// a grown-up question first (Ahmed 2026-11-11, replaces typing the parent's name): 3 numbers written as ARABIC WORDS ("واحد - ثلاثة - خمسة"); the parent taps them on a keypad.
// Guards the account page and every credits / unlock sheet. Passed once = no more questions until the app is opened again. Switch off: settings coins.parentGate=false.
let gateOk=false;
const GATEW=['','واحد','اثنين','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة'], GATED='٠١٢٣٤٥٦٧٨٩';
function parentGate(then){
  if(gateOk||CS().parentGate===false) return then();
  const want=[0,0,0].map(()=>1+Math.floor(Math.random()*9)); let got=[];
  coinPopPro(`<h2 class="outline">لولي الأمر</h2><p class="msg-text">اضغط الأرقام دي بالترتيب:</p><p class="msg-text gate-w">${want.map(n=>GATEW[n]).join(' - ')}</p>
    <div class="gate-dots" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="gate-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" class="gate-k" data-n="${n}">${GATED[n]}</button>`).join('')}<span></span><button type="button" class="gate-k gate-x" aria-label="مسح">⌫</button></div>`, p=>{
    p.parentNode.classList.add('pro');   // the parent area is soft and calm, not the game look (css/account.css)
    const dots=$$('.gate-dots i',p), paint=()=>dots.forEach((d,i)=>d.classList.toggle('on',i<got.length));
    $$('.gate-k[data-n]',p).forEach(k=>k.addEventListener('click',()=>{ if(got.length>=3) return; got.push(+k.dataset.n); paint();
      if(got.length<3) return;
      if(got.join()===want.join()){ gateOk=true; coinClose(); then(); }
      else { if(anim) G.fromTo($('.gate-dots',p),{x:-10},{x:0,duration:.4,ease:'elastic.out(1,.3)'}); got=[]; setTimeout(paint,250); } }));
    $('.gate-x',p).addEventListener('click',()=>{ got.pop(); paint(); }); });
}

/* ---------- the share sheet ---------- */
// ?r= = the parent's ref code or server id (js/sync.js); never the email (no server = no r at all)
function shareLink(){ const u=CS().shareUrl||location.origin+location.pathname.replace(/[^/]*$/,''), A=window.ACCOUNT||{}, r=A.ref||(A.token&&A.id&&!String(A.id).includes('@')?A.id:'');
  return r?u+(u.includes('?')?'&':'?')+'r='+encodeURIComponent(r):u; }
/* SHARE (Ahmed 2026-11-19): NO device share sheet any more. One button per app - WhatsApp, Facebook, Messenger, Telegram - each opens THAT app with the dashboard message (settings coins.shareText,
   dashboard "رسالة الدعوة والمشاركة") + the parent's link already written; the parent only picks who gets it and sends inside that app. Any share = 1 credit, at most dailyCap (20) shares a day (see the share check below).
   [key, Arabic name, English name, colour, icon] */
const SHAPPS=[
 ['wa','واتساب','WhatsApp','#25D366','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.5a9.400 9.400 0 0 0-8 14.300L2.600 21.500l4.800-1.300A9.400 9.400 0 1 0 12 2.500zm0 17.200c-1.500 0-2.900-.4-4.100-1.200l-.3-.2-2.800.8.8-2.700-.2-.3a7.700 7.700 0 1 1 6.600 3.600zm4.200-5.700c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.100l-.7.900c-.1.200-.3.200-.5.100-1.300-.6-2.200-1.200-3-2.600-.2-.4.200-.4.600-1.200.1-.1 0-.3 0-.4l-.7-1.700c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.100-.6.300-.6.600-.9 1.300-.9 2.100 0 .9.400 1.800 1 2.500 1.100 1.500 2.500 2.600 4.300 3.300 1.600.6 2.200.5 3 .4.600-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.1-1.200-.1-.1-.2-.2-.5-.3z"/></svg>'],
 ['fb','فيسبوك','Facebook','#1877F2','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.500 21.500v-8h2.700l.4-3.200h-3.100V8.300c0-.9.300-1.500 1.600-1.500h1.700V3.900c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.400-4 4.100v2.400H7.700v3.200h2.700v8z"/></svg>'],
 ['ms','ماسنجر','Messenger','#0084FF','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.500 2 2 6.200 2 11.400c0 2.900 1.400 5.500 3.700 7.200V22l3.400-1.900c.9.300 1.900.4 2.900.4 5.500 0 10-4.200 10-9.500S17.500 2 12 2zm1 12.800l-2.500-2.700-4.900 2.700 5.400-5.700 2.600 2.700 4.800-2.700z"/></svg>'],
 ['tg','تيليجرام','Telegram','#27A7E7','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21.200 3.600L2.900 10.700c-1.200.5-1.200 1.200-.2 1.500l4.700 1.500 1.800 5.600c.2.600.1.800.7.800.5 0 .7-.2 1-.5l2.200-2.200 4.600 3.400c.8.500 1.500.2 1.800-.8l3-14.200c.3-1.200-.5-1.800-1.300-1.200zM8.800 13.200l9.500-6c.4-.3.800-.1.500.2l-7.800 7.100-.3 3.200z"/></svg>']];
const shareMobile=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
// the address that opens the app itself (a phone) or its web page (a computer)
function shareHref(k,text,url){ const e=encodeURIComponent, all=(text+(url?' '+url:'')).trim(), m=shareMobile();
  if(k==='wa') return m?'whatsapp://send?text='+e(all):'https://wa.me/?text='+e(all);
  if(k==='tg') return m?'tg://msg?text='+e(all):'https://t.me/share/url?url='+e(url||' ')+'&text='+e(text);
  if(k==='ms') return m?'fb-messenger://share/?link='+e(url||location.origin+location.pathname):'https://www.messenger.com/';   // Messenger takes a link only: the message text is copied (shareGo)
  return 'https://www.facebook.com/sharer/sharer.php?u='+e(url||(location.origin+location.pathname))+'&quote='+e(text); }
// open the app: its own address scheme replaces the page (the app goes to the background, the share check below sees it leave), a web address opens in a new tab
function shareGo(k,text,url){ if(text==null){ text=CS().shareText||CS().appName||'EasyStudy'; url=shareLink(); }
  const h=shareHref(k,text,url||'');
  if(k==='ms'){ try{ navigator.clipboard.writeText((text+' '+(url||'')).trim()); }catch(x){} COPIED=!shareMobile(); }   // Messenger cannot take a text: the full message is copied, the parent pastes it there
  if(/^https?:/.test(h)) window.open(h,'_blank'); else location.href=h; }
let COPIED=false;
/* ONE «شارك» button = the device's own share sheet (Ahmed 2026-12-22; replaces the WhatsApp/Facebook/Messenger/Telegram popup). Resolves 'sent' when the share was completed,
   'cancel' when the sheet was closed without sending. A browser without navigator.share: the message + link is copied ('copied', the fallback). */
async function shareNative(text,url){
  if(navigator.share){ try{ await navigator.share({text:text||'',url:url||undefined}); return 'sent'; }catch(e){ return 'cancel'; } }
  try{ await navigator.clipboard.writeText(((text||'')+' '+(url||'')).trim()); }catch(e){ return 'none'; }
  return 'copied'; }
/* SHARE-TO-UNLOCK (Ahmed 2026-12-07, replaces the credits system): a locked lesson opens right after ONE share of THAT lesson. No credits, no counting, no daily cap.
   The lock popup (lockTap below) shows the four app buttons; the share check = the app must really LEAVE (WhatsApp / Facebook / Messenger opened over it) within a few seconds,
   stay away at least coins.shareMinSec (8 s) and come BACK; then the lesson opens. Switch: dashboard coins.enabled ("فتح الدروس بالشير"); off = no share button, subscribe only. */
let SHR=null;
const shareMin=()=>CV('shareMinSec')*1000;
function shareArm(k,ul,after){ const me=SHR={ul,at:Date.now(),left:0,after}, copy=k==='ms'&&!shareMobile(), leaveIn=copy?60000:6000;
  setTimeout(()=>{ if(SHR===me&&!SHR.left){ SHR=null; shareNote(copy?'copied':'no',after); } },leaveIn); }
document.addEventListener('visibilitychange',()=>{ if(!SHR) return;
  if(document.hidden){ if(!SHR.left) SHR.left=Date.now(); return; }
  if(!SHR.left) return; const s=SHR; SHR=null;
  if(Date.now()-s.left<shareMin()) return shareNote('short',s.after);
  shareUnlocked(s.ul); });
// the share happened: this lesson opens for this child (to 31 Aug like every opened lesson), no credits
function shareUnlocked(ul){ if(!ul) return; const s=cGet(unlockKey(),[]); if(!s.includes(ul.id)) s.push(ul.id); cSet(unlockKey(),s); if(typeof subSeason==='function') subSeason();
  coinClose(); lockBack=null; if(typeof chime==='function') chime(3); ul.onOpen&&ul.onOpen(); }
function shareNote(why,after){
  const txt={no:CT('ملحقناش نشوف المشاركة اتبعتت. ابعت الرسالة وارجع هنا عشان الدرس يتفتح','We did not see the share go out. Send the message, then come back here to open the lesson'),
    short:CT('رجعت بسرعة قوي. ابعت الرسالة فعلًا وارجع هنا عشان الدرس يتفتح','You came back too fast. Really send the message, then come back here to open the lesson'),
    copied:CT('الرابط اتنسخ. الصقه في محادثة أو جروب وابعته، وارجع هنا عشان الدرس يتفتح','The link is copied. Paste it in a chat or group and send it, then come back here to open the lesson')}[why];
  coinPopPro(`<h2 class="outline">${why==='copied'?CT('اتنسخ','Copied'):CT('لسه','Not yet')}</h2><p class="msg-text">${txt}</p><button class="pill green" data-ok>${CT('تمام','OK')}</button>`,
    pp=>$('[data-ok]',pp).addEventListener('click',()=>why==='copied'&&!after?coinClose():(after?after():coinClose()))); }
// "invite a friend" from the account page = the same app buttons, no rewards
function coinSheet(after){ coinClose(); invitePage(null,after); }

/* ---------- INVITE A FRIEND (Ahmed 2026-11-17) — account page row "دعوة صديق" ----------
   Every parent has ONE personal link (shareLink(): the app address + ?r=<their code>); a friend who registers from it is tied to that parent on the server (parents.ref_by).
   When the admin activates a subscription of that friend, the server pays the parent settings.coins.referral.subCoins credits (once per subscription, never to oneself) and the wallet
   history gets a 'refsub' row (who = the student's first name). That row is the notice: it shows on the notifications page (unread until tapped) and in the credits history. */
const refSeen=()=>cGet('es.refSeen',[]);
function refNotices(){ const S=new Set(refSeen()); return ((wallet().hist)||[]).filter(h=>h.k==='refsub'||h.k==='referral').map(h=>({k:{id:'ref',name:h.who||''},key:'ref:'+h.at,t:h.at,r:{st:'ref',sub:h.k==='refsub',n:h.n,who:h.who||'',seen:S.has(h.at)}})); }
function refMark(keys){ const S=new Set(refSeen()); refNotices().forEach(x=>{ if(!keys||keys.includes('ref|'+x.key)) S.add(x.t); }); cSet('es.refSeen',[...S].slice(-300)); }
// the parent's code makes the link: a device that lost it (an old sign-in, an ended session) asks the server again, or signs in again with the contact kept on the device (no code any more)
async function inviteEnsure(){
  const A0=window.ACCOUNT||{}; if(A0.ref&&A0.token) return true;
  if(typeof syCall!=='function') return false;
  const s=typeof sySession==='function'&&sySession();
  if(s&&s.token){ const r=await syCall('/me'); if(!r) return false;
    if(r.j&&r.j.ok&&r.j.me&&r.j.me.ref){ const me=r.j.me; wlSet('es.account',{...(acct()||{}),ref:me.ref}); wlSet('es.session',{...(sySession()||{}),ref:me.ref}); window.ACCOUNT={...(window.ACCOUNT||{}),ref:me.ref,token:s.token}; return true; } }
  const a=acct(); if(a&&(a.email||a.phone)&&await syApi()){
    const r=await syCall('/auth/login',{email:a.email||'',phone:a.phone||'',curr:currPick()||{},device:typeof syDevice==='function'?syDevice():''});
    if(r&&r.j&&r.j.ok&&r.j.me){ syTake(r.j.token,r.j.me); if(typeof syPushKids==='function') syPushKids(); return !!(window.ACCOUNT&&window.ACCOUNT.ref); } }
  return false; }
function invitePage(tried,after){
  let o=$('#invPage'); if(!o){ o=el('div','acctpage',''); o.id='invPage'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Invite a friend'); document.body.append(o); }
  const A=window.ACCOUNT||{}, ok=!!(A.ref&&A.token), url=ok?shareLink():'';
  const wait=!ok&&tried!=='done';
  o.innerHTML=`<div class="ac-top"><button class="rb ac-back inv-back" aria-label="Back">${ICON.back}</button><h2>دعوة صديق</h2></div>
    <div class="ac-in inv-card"><section class="ac-card inv-hero"><i class="inv-ic">${ACH.inv}</i><h3>شارك لينكك مع أصحابك</h3><p>ابعت لينك التطبيق لأي صاحب ليك.</p></section>
      <section class="ac-card">${ok?`<label class="inv-l"><span>لينكك</span></label><div class="inv-row"><input class="inv-url" type="text" readonly dir="ltr" value="${wlEsc(url)}"><button class="pill green inv-copy" type="button">نسخ</button></div><p class="pf-ok inv-ok" hidden>اتنسخ</p>
        <p class="inv-or">أو</p><button class="pill green inv-share" type="button">شارك</button>`
      :wait?`<p class="inv-wait">جاري تجهيز لينكك…</p>`
      :`<p class="wl-err">مقدرناش نجهز لينكك دلوقتي. اتأكد إنك متصل بالإنترنت وجرب تاني.</p><button class="pill green inv-retry" type="button">جرب تاني</button>`}</section></div>`;
  $('.inv-back',o).addEventListener('click',()=>{ o.hidden=true; if(after) after(); });
  const cp=$('.inv-copy',o), rt=$('.inv-retry',o);
  if(cp) cp.addEventListener('click',async()=>{ const f=$('.inv-url',o), t=(CS().shareText||'')+' '+url; try{ await navigator.clipboard.writeText(t.trim()); }catch(e){ f.select(); try{ document.execCommand('copy'); }catch(x){} } $('.inv-ok',o).hidden=false; });
  const sh=$('.inv-share',o);
  if(sh) sh.addEventListener('click',async()=>{ const r=await shareNative(CS().shareText||CS().appName||'EasyStudy',url); if(r==='sent'&&typeof trackShare==='function') trackShare(); if(r==='copied') $('.inv-ok',o).hidden=false; });
  if(rt) rt.addEventListener('click',()=>invitePage(null,after));
  if(!tried) document.body.append(o); o.hidden=false; if(!tried) pop('.ac-card',{y:14});
  if(!ok&&!tried) inviteEnsure().then(g=>{ if(!o.hidden) invitePage('done',after); }); }

/* ---------- a tap on a locked lesson (Ahmed 2026-12-07: share-to-unlock, NO credits) ----------
   kind 'lesson': popup "إنت على الباقة المجانية": (1) share THIS lesson (WhatsApp / Facebook / Messenger / Telegram) and it opens right after the share (dashboard coins.enabled = on);
   (2) beneath, the term subscription (every subject + lesson to 31 Aug) when subscriptions are on. Neither on / kind 'unit' = "this opens later". onOpen() redraws the map. */
// one column of the subscribe choice in the lock popup (monthly | term): title, what it opens, price (old price struck through when discounted), its own button
function lkCol(key,ttl,what,pr,btn,tn){ return `<div class="lkcol"><h3>${ttl}</h3><p class="msg-text">${what}</p><p class="lkstu">${pr.disc?`<bdi dir="ltr" class="lkp">${EN(pr.fin)}</bdi> ${CT('بدل','instead of')} <bdi dir="ltr" class="lkold">${EN(pr.price)}</bdi>`:`<bdi dir="ltr" class="lkp">${EN(pr.fin)}</bdi>`} ${CT('جنيه','EGP')}${tn?' · '+tn:''}</p><button class="pill lkbtn" data-sub="${key}">${btn}</button></div>`; }
function lockTap(kind,item,cost,art,onOpen){
  const title=CT('إنت على الباقة المجانية','You are on the free plan');
  const kid=typeof kidNow==='function'?kidNow():null, subOk=kind==='lesson'&&!!kid&&typeof subIsOn==='function'&&subIsOn()&&typeof subTermsFor==='function'&&subTermsFor(kid).some(x=>x[0]===subTermNow());
  const shOk=kind==='lesson'&&coinsOn()&&!!item&&!!item.id;
  if(!shOk&&!subOk){ message(CT('مقفول','Locked'),CT('ده هيتفتح قريبًا','This opens later!'),art); return; }
  const lid='l:'+item.id, again=()=>lockTap(kind,item,cost,art,onOpen), t=subTermNow(), pr=subOk?subPrice(kid.grade||'p1',t):null, pm=subOk?subPrice(kid.grade||'p1',t+'m'):null, tn=subOk?((SUBT_ALL.find(x=>x[0]===t)||[])[1]||''):'';
  coinPopPro(`<div class="lkart">${art||''}</div><h2 class="outline">${title}</h2>
    ${shOk?`<p class="msg-text lkmsg">${CT('شارك','Share')} <b>${CT('الدرس ده','this lesson')}</b>${CT('، ابعته لصاحبك. أول ما ترجع، الدرس هيتفتح','. Send it to a friend. As soon as you come back, the lesson opens')}</p>
      <button class="pill lkshare" data-share>${CT('شارك','Share')}</button>`:''}
    ${subOk?`<div class="lksub">${shOk?`<div class="lkor"><span>${CT('أو','or')}</span></div>`:''}
      <div class="lkcols${pm.fin>0?'':' one'}">
        ${pm.fin>0?lkCol(t+'m',CT('اشتراك شهري','Monthly'),CT('كل المواد وكل الدروس المتاحة لمدة 30 يوم','Every subject and available lesson for 30 days'),pm,CT('اشترك شهر','Subscribe 1 month'),''):''}
        ${lkCol(t,CT('اشتراك الترم','Term'),CT('كل المواد وكل الدروس المتاحة طول السنة الدراسية لحد 31/8','Every subject and available lesson until 31/8'),pr,CT('اشترك ترم','Subscribe term'),'')}
      </div></div>`:''}
    ${promoLine()}`, p=>{
    promoWire(p,onOpen);
    const sb=$('[data-share]',p);
    if(sb) sb.addEventListener('click',async()=>{
      const txt=(CS().shareText||CS().appName||'EasyStudy')+(item.title?' — '+item.title:'');
      const r=await shareNative(txt,shareLink());
      if(r==='sent'){ if(typeof trackShare==='function') trackShare(); shareUnlocked({id:lid,onOpen}); }   // the share was sent: the lesson opens
      else if(r==='copied') shareNote('copied',again); });
    $$('[data-sub]',p).forEach(b=>b.addEventListener('click',()=>parentGate(()=>{ coinClose(); subBuy(kid.id,b.dataset.sub,again,onOpen); }))); });
}

/* ---------- PROMO CODES (Marwa 2026-11-05) ----------
   The admin makes codes in admin.html (page "البرومو كود"); settings.promos = [{code, what, target, uses, max, until, on, note}]
     what   = lesson | unit | subject | all | any (the user picks ONE built lesson, then it opens; one use) | percent (pct = 1-100 % off a subscription price (100 = free, no receipt); term = opens the whole term t1|t2 for the child, to 31 Aug; used when the receipt is sent)         target = l:<subject>-<folder> | u:<subject>:<unit> | <subject id> | ''
     uses   = once (one use in total) | many (each child once; max = most uses in total, 0 = no limit)    until = 'YYYY-MM-DD' (last day) or ''
   A small underlined line under "اجمع كريدتس" in the lock popup opens the code field. A good code opens its target for THIS child
   (stored with the unlocks: the item id, 's:<subject>' or '*'), costs no credits, and adds a 0-credit "promo" row to the history.
   LOCAL (no settings "api"): the codes come from the settings on this device and the uses are counted on this device only (es.promoUses),
   so "once" means once per device. SERVER (settings "api"): the app sends POST /promo {child, code}; the server keeps the codes
   (never sent to the app) and counts every use (server/src/index.js promo). */
const promoNorm=c=>String(c||'').toUpperCase().replace(/[\s\-_]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function promoWhat(p){ if(!p) return ''; if(typeof p==='string'&&p.indexOf('term:')===0) return CT(p==='term:t2'?'اشتراك الترم التاني':'اشتراك الترم الأول',p==='term:t2'?'Term 2 subscription':'Term 1 subscription'); if(typeof p==='string') p={what:p==='*'?'all':p[0]==='s'?'subject':p[0]==='u'?'unit':'lesson',target:p[0]==='s'?p.slice(2):p};
  const t=p.target||'';
  if(p.what==='all') return CT('كل المواد','All subjects');
  if(p.what==='any') return CT('أي درس تختاره','Any lesson you choose');
  if(p.what==='subject'){ const s=COURSE.subjects.find(x=>x.id===t); return CT('مادة ','Subject ')+(s?s.name:t); }
  if(p.what==='unit'){ const s=subjOf(t), u=t.split(':')[2]; return (s?s.name+' · ':'')+CT('الوحدة ','Unit ')+num(u||''); }
  const l=lessonOf(t), s=subjOf(t); return l?(s?s.name+' · ':'')+(l.title||''):t; }
const promoKey=p=>p.what==='all'?'*':p.what==='subject'?'s:'+p.target:p.target;
function promoCheck(code){   // local check -> {p} or {err}
  const c=promoNorm(code); if(!c) return {err:'empty'};
  const p=(ESET.promos||[]).find(x=>promoNorm(x.code)===c); if(ESET.promoOn===false||!p||p.on===false) return {err:'bad'};
  if(p.until&&new Date().toISOString().slice(0,10)>p.until) return {err:'old'};
  if(p.what==='all') return {err:'bad'};   // removed type (2026-11-20): use the term-subscription code
  if(p.what!=='any'&&p.what!=='percent'&&p.what!=='term'&&p.what!=='month'&&!p.target) return {err:'bad'};
  const U=cGet('es.promoUses',{}), mine=cGet(freeKey()+'.promo',[]), n=U[c]||0;
  if(mine.includes(c)) return {err:'used'};
  if(p.uses!=='many'&&n>=1) return {err:'used'};
  if(p.uses==='many'&&+p.max>0&&n>=+p.max) return {err:'full'};
  return {p,c}; }
function promoApply(p,c){ const id=promoKey(p), s=cGet(unlockKey(),[]); if(!s.includes(id)) s.push(id); cSet(unlockKey(),s); if(typeof subSeason==='function') subSeason();
  const U=cGet('es.promoUses',{}); U[c]=(U[c]||0)+1; cSet('es.promoUses',U);
  const mine=cGet(freeKey()+'.promo',[]); mine.push(c); cSet(freeKey()+'.promo',mine);
  const w=wallet(); w.hist.push({k:'promo',id,n:0,at:Date.now(),child:coinChild(),code:c}); walletSave(w); }
const PROMO_ERR={empty:['اكتب الكود الأول','Type the code first'],bad:['الكود ده مش صحيح','This code is not valid'],old:['الكود ده انتهى','This code has expired'],
  used:['الكود ده اتستخدم قبل كده','This code was already used'],full:['الكود ده خلص عدد مرات استخدامه','This code has no uses left'],net:['مفيش اتصال، جرّب تاني','No connection, try again'],'wrong-school':['الكود ده لمدرسة تانية','This code is for another school'],'not-yours':['مقدرناش نتأكد من الطالب، جرّب تاني','Could not check the student, try again'],slow:['محاولات كتير، جرّب بكرة','Too many tries, try tomorrow']};
function promoLine(){ if(ESET.promoOn===false) return ''; return `<button type="button" class="cpromo" data-promo>${CT('عندك برومو كود؟','Have a promo code?')}</button>
  <form class="cpromof" hidden autocomplete="off"><input class="cpromoin" name="code" dir="ltr" inputmode="latin" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="${CT('اكتب الكود','Type the code')}" aria-label="${CT('البرومو كود','Promo code')}">
  <button class="pill green cpromogo">${CT('فعّل','Use')}</button><p class="cpromoerr" role="alert" hidden></p></form>`; }
function promoWire(pp,onOpen,ctx){
  const b=$('[data-promo]',pp), f=$('.cpromof',pp); if(!b||!f) return; const inp=$('input',f), er=$('.cpromoerr',f);
  b.addEventListener('click',()=>{ b.hidden=true; f.hidden=false; pp.classList.add('promo-on'); inp.focus(); });   // the padlock picture hides: room for the field on short screens
  const bad=k=>{ er.textContent=CT(...PROMO_ERR[k]||PROMO_ERR.bad); er.hidden=false; inp.classList.add('bad'); inp.focus();   // same as every form (welcome.js wlBad): red, shake, focus
    if(anim) G.fromTo(inp,{x:0},{x:8,duration:.06,repeat:5,yoyo:true,clearProps:'transform'}); };
  inp.addEventListener('input',()=>{ er.hidden=true; inp.classList.remove('bad'); });
  const ok=p=>{ coinClose(); paintHud(); if(typeof chime==='function') chime(3);
    coinPopPro(`<h2 class="outline">${CT('اتفتح!','Unlocked!')}</h2><div class="msg-art">${typeof CAR==='function'?`<span class="car">${CAR('happy')}</span>`:''}</div>
      <p class="msg-text">${CT('الكود فتح لك:','The code opened:')}<br><b>${promoWhat(p)}</b></p><button class="pill green" data-pgo>${CT('يلا نذاكر','Let\'s go')}</button>`,
      q=>{ const go=()=>{ coinClose(); onOpen&&onOpen(); }; $('[data-pgo]',q).addEventListener('click',go); $('.popx',q).addEventListener('click',()=>onOpen&&onOpen()); }); };
  f.addEventListener('submit',async e=>{ e.preventDefault(); const code=inp.value; if(!promoNorm(code)) return bad('empty');
    const go=$('.cpromogo',f); go.disabled=true; const r=await promoGo(code,undefined,ctx&&ctx.path,ctx&&ctx.child); go.disabled=false;
    if(r.err) return bad(r.err);
    if(r.pick) return promoPick(code,ok,onOpen);
    if(r.term){ coinClose(); if(typeof chime==='function') chime(3); if(typeof drawSubjects==='function'&&$('#subjects')&&!$('#subjects').hidden) drawSubjects();
      return coinPopPro(`<h2 class="outline">${CT('تم التفعيل!','Activated!')}</h2><div class="msg-art">${typeof CAR==='function'?`<span class="car">${CAR('happy')}</span>`:''}</div>
        <p class="msg-text">${CT('تم تفعيل الاشتراك حتى ','The subscription is active until ')}<b>${typeof subDateL==='function'?subDateL(r.term.until):''}</b></p><button class="pill green" data-pgo>${CT('يلا نذاكر','Let\'s go')}</button>`,
        q=>{ const go=()=>{ coinClose(); onOpen&&onOpen(); }; $('[data-pgo]',q).addEventListener('click',go); $('.popx',q).addEventListener('click',()=>onOpen&&onOpen()); }); }
    if(r.pct){   // a percent-off code: it works on the subscription price (subs.js hands us ctx.pct); anywhere else it only tells what it is, nothing is used
      if(ctx&&ctx.pct) return ctx.pct(r.pct,code);
      return coinPopPro(`<h2 class="outline">${CT('كود خصم','Discount code')}</h2><p class="msg-text">${CT('الكود ده خصم ','This code gives ')}<b>${num(r.pct)}%</b>${CT(' على الاشتراك. بتكتبه في صفحة الاشتراك وقت الدفع.',' off a subscription. Type it on the subscription page when you pay.')}</p><button class="pill green" data-pgo>${CT('تمام','OK')}</button>`,
        q=>{ $('[data-pgo]',q).addEventListener('click',coinClose); }); }
    ok(r.p); });
}
/* «عندك كود؟» POPUP (Ahmed 2026-12-18). ONE popup (code field + «تفعيل») that reuses the promo-code flow above (promoWire / promoGo: same answers, same «اتفعّل» popups).
   (a) after a sign-in / sign-up: shown when the student has no subscription AND lessons are locked (promoPickable), once per sign-in (sessionStorage es.codeAsk);
   (b) registration / editing a student, languages curriculum: when the chosen school has a code group (server GET /school-codes/has?school=), the same popup asks for the code at that moment;
   the student is not on the server yet then, so the code is kept (sessionStorage es.pendCode) and redeemed right after the student is saved (POST /school-code {child, code}: only school codes; «الكود ده لمدرسة تانية» when it is another school's). */
function codeAskSoon(){ try{ sessionStorage.setItem('es.codeAsk','1'); }catch(e){} codeAskChain(0); }
function codeHasLive(k){ try{ const A=typeof subAll==='function'?subAll():{}; return Object.values(A[k.id]||{}).some(r=>r&&r.st&&r.st!=='credit'&&typeof subLive==='function'&&subLive(r)); }catch(e){ return false; } }
function codePop(o){   // o = {child, path, pre (kept code), auto (submit at once)}
  coinPopPro(`<h2 class="outline">${CT('عندك كود؟','Have a code?')}</h2><p class="msg-text">${CT('اكتب الكود وفعّله','Type the code and activate it')}</p>
    <button type="button" data-promo hidden></button>
    <form class="cpromof cp-f" autocomplete="off"><input class="cpromoin" name="code" dir="ltr" inputmode="latin" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="${CT('اكتب الكود','Type the code')}" aria-label="${CT('الكود','Code')}">
    <button class="pill green cpromogo">${CT('تفعيل','Activate')}</button><p class="cpromoerr" role="alert" hidden></p></form>
    <button type="button" class="pill cream cp-later">${CT('لاحقًا','Later')}</button>`,
    p=>{ promoWire(p,()=>{ if(typeof drawSubjects==='function'&&$('#subjects')&&!$('#subjects').hidden) drawSubjects(); },{path:o.path,child:o.child});
      $('.cp-later',p).addEventListener('click',coinClose); const inp=$('.cpromoin',p);
      if(o.pre){ inp.value=o.pre; if(o.auto) setTimeout(()=>{ const f=$('.cp-f',p); if(f&&f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit',{cancelable:true})); },250); } else setTimeout(()=>inp.focus(),50); }); }
async function codeAskChain(n){   // waits until the home page is showing and no other popup is open, then does what is waiting
  let pend=null, ask=false; try{ pend=JSON.parse(sessionStorage.getItem('es.pendCode')||'null'); ask=sessionStorage.getItem('es.codeAsk')==='1'; }catch(e){}
  if(pend&&!pend.kid) pend=null;   // the student is not saved yet: codePendSet() starts this again
  if(!pend&&!ask) return;
  const ready=()=>{ try{ const k=typeof kidNow==='function'&&kidNow(), sj=$('#subjects'), po=$('#coinPop'); return !!k&&sj&&!sj.hidden&&!(po&&!po.hidden)&&!$('.overlay:not([hidden]):not(#coinPop)'); }catch(e){ return false; } };
  if(!ready()){ if(n<60) setTimeout(()=>codeAskChain(n+1),1500); return; }
  if(pend){ try{ sessionStorage.removeItem('es.pendCode'); }catch(e){} if(!kids().some(k=>k.id===pend.kid)) return;
    await new Promise(r=>setTimeout(r,1200)); return codePop({child:pend.kid,path:'/school-code',pre:pend.code,auto:true}); }
  try{ sessionStorage.removeItem('es.codeAsk'); }catch(e){}
  try{ if(ESET.promoOn===false||!API()) return; const k=kidNow(); if(!k||codeHasLive(k)) return;
    if(typeof subSync==='function') await subSync();
    if(codeHasLive(k)||!promoPickable().length) return; }catch(e){ return; }
  codePop({child:k0()}); }
const k0=()=>{ const k=typeof kidNow==='function'&&kidNow(); return k?k.id:undefined; };
// registration / edit student: the chosen school has codes -> ask for the code now (kept until the student is saved)
async function codeSchoolAsk(school,kidId){
  try{ if(!API()||!school) return; const r=await fetch(API()+'/school-codes/has?school='+encodeURIComponent(school)).then(x=>x.json()).catch(()=>null); if(!r||!r.has) return;
    coinPopPro(`<h2 class="outline">${CT('عندك كود؟','Have a code?')}</h2><p class="msg-text">${CT('اكتب كود المدرسة، وهيتفعّل بعد ما تكمّل التسجيل','Type the school code; it is activated when you finish signing up')}</p>
      <form class="cpromof cp-f" autocomplete="off"><input class="cpromoin" name="code" dir="ltr" inputmode="latin" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="${CT('اكتب الكود','Type the code')}" aria-label="${CT('الكود','Code')}">
      <button class="pill green cpromogo">${CT('تفعيل','Activate')}</button><p class="cpromoerr" role="alert" hidden></p></form>
      <button type="button" class="pill cream cp-later">${CT('لاحقًا','Later')}</button>`,
      p=>{ const f=$('.cp-f',p), inp=$('.cpromoin',p); $('.cp-later',p).addEventListener('click',coinClose); setTimeout(()=>inp.focus(),50);
        f.addEventListener('submit',e=>{ e.preventDefault(); const c=promoNorm(inp.value), er=$('.cpromoerr',p);
          if(!c){ er.textContent=CT(...PROMO_ERR.empty); er.hidden=false; inp.classList.add('bad'); return; }
          try{ sessionStorage.setItem('es.pendCode',JSON.stringify({code:c,school,kid:kidId||''})); }catch(x){}
          f.hidden=true; $('.msg-text',p).textContent=CT('تمام، هنفعّل الكود بعد ما تحفظ بيانات الطالب','Done. The code is activated after you save the student'); $('.cp-later',p).textContent=CT('تمام','OK'); }); }); }catch(e){} }
// the student was saved: the kept code now has a student to open
function codePendSet(kidId){ try{ const p=JSON.parse(sessionStorage.getItem('es.pendCode')||'null'); if(!p) return; p.kid=kidId; sessionStorage.setItem('es.pendCode',JSON.stringify(p)); codeAskChain(0); }catch(e){} }
codeAskChain(0);
// one try of a code: {err} | {pick:true} (an "any lesson" code: the user must choose the lesson, nothing is used yet) | {pct:N} (percent off a subscription, nothing used yet) | {p} (opened)
async function promoGo(code,id,path,child){   // path '/school-code' = the school-code popup (only school codes); child = another student than the active one
  if(API()){
    const r=await fetch(API()+(path||'/promo'),{method:'POST',headers:{'Content-Type':'application/json',...(window.ACCOUNT&&ACCOUNT.token?{Authorization:'Bearer '+ACCOUNT.token}:{})},body:JSON.stringify({child:child||coinChild(),code,...(id?{id}:{})})})
      .then(x=>x.json()).catch(()=>({error:'net'}));
    if(!r||!r.ok) return {err:r&&PROMO_ERR[r.error]?r.error:r&&r.error==='net'?'net':'bad'};
    if(r.pick) return {pick:true};
    if(r.percent) return {pct:+r.percent};
    if(r.term){ apiTake(r); if(typeof subSync==='function') subSync(); return {term:r.term}; }
    apiTake(r); return {p:r.promo}; }
  const x=promoCheck(code); if(x.err) return x;
  if(x.p.what==='percent') return +x.p.pct>0&&+x.p.pct<=100?{pct:+x.p.pct}:{err:'bad'};
  if(x.p.what==='term'||x.p.what==='month'){ const mo=x.p.what==='month'; if(!/^t[12]$/.test(x.p.term||'')) return {err:'bad'}; const k=kids().find(z=>z.id===coinChild()); if(!k) return {err:'bad'};
    const key=subKey(k,x.p.term+(mo?'m':'')), rec={st:'active',at:Date.now(),trial:0,until:subEnd(Date.now(),mo),price:0,ref:'code:'+x.c,seen:true,by:'promo',local:true}; subSave(k.id,key,rec); promoSpend(code); const w=wallet(); w.hist.push({k:'promo',id:(mo?'month:':'term:')+x.p.term,n:0,at:Date.now(),child:coinChild(),code:x.c}); walletSave(w); return {term:{key,until:rec.until}}; }
  if(x.p.what==='any'){ if(!id) return {pick:true}; if(!promoPickable().some(g=>g.ls.some(l=>'l:'+l.id===id))) return {err:'bad'};
    const q={what:'lesson',target:id}; promoApply(q,x.c); return {p:q}; }
  promoApply(x.p,x.c); return {p:x.p}; }
// a percent code was used on a subscription without a server: count the use on this device (with a server, POST /subs counts it)
function promoSpend(code){ const c=promoNorm(code), U=cGet('es.promoUses',{}); U[c]=(U[c]||0)+1; cSet('es.promoUses',U);
  const mine=cGet(freeKey()+'.promo',[]); mine.push(c); cSet(freeKey()+'.promo',mine); }
// the lessons an "any lesson" code can open: built, shown, and not open for this child already
function promoPickable(){ const un=new Set(cGet(unlockKey(),[])), out=[];
  COURSE.subjects.forEach(s=>{ if(!s.lessons) return;
    const ls=s.lessons.filter(l=>l.file&&!l.hidden&&!promoOpen(un,'l:'+l.id)&&accessOf({},true,'l:'+l.id,0,'lesson').st!=='open'&&((ESET.items||{})['l:'+l.id]||{}).st!=='soon');
    if(ls.length) out.push({s,ls}); }); return out; }
function promoPick(code,ok,onOpen){
  const G2=promoPickable();
  if(!G2.length){ coinPopPro(`<h2 class="outline">${CT('كل الدروس مفتوحة','All lessons are open')}</h2><p class="msg-text">${CT('مفيش درس مقفول تفتحه بالكود ده دلوقتي.','There is no locked lesson left to open.')}</p><button class="pill green" data-pgo>${CT('تمام','OK')}</button>`,
      q=>{ $('[data-pgo]',q).addEventListener('click',coinClose); }); return; }
  let cur=G2[0].s.id, chosen='';
  coinPopPro(`<h2 class="outline">${CT('اختار الدرس','Choose a lesson')}</h2>
    ${G2.length>1?`<select class="cpick-s" aria-label="${CT('المادة','Subject')}">${G2.map(g=>`<option value="${g.s.id}">${g.s.name}</option>`).join('')}</select>`:''}
    <div class="cpick-l" role="listbox"></div><p class="cpromoerr" role="alert" hidden></p>
    <button class="pill green" data-pgo disabled>${CT('افتح الدرس','Open the lesson')}</button>`,
    q=>{ const box=$('.cpick-l',q), btn=$('[data-pgo]',q), er=$('.cpromoerr',q), sel=$('.cpick-s',q);
      const draw=()=>{ const g=G2.find(x=>x.s.id===cur); let u=null; box.innerHTML=g.ls.map(l=>{ const h=l.unit!==u?(u=l.unit,`<b class="cpick-u">${CT('الوحدة ','Unit ')}${num(l.unit)}</b>`):'';
          return h+`<button type="button" class="cpick-i${chosen==='l:'+l.id?' on':''}" role="option" data-id="l:${l.id}">${num(l.lesson)}. ${l.title||''}</button>`; }).join(''); };
      draw(); if(sel) sel.addEventListener('change',()=>{ cur=sel.value; chosen=''; btn.disabled=true; draw(); });
      box.addEventListener('click',e=>{ const b=e.target.closest('.cpick-i'); if(!b) return; chosen=b.dataset.id; btn.disabled=false; er.hidden=true; $$('.cpick-i',box).forEach(x=>x.classList.toggle('on',x===b)); });
      btn.addEventListener('click',async()=>{ if(!chosen) return; btn.disabled=true; const r=await promoGo(code,chosen);
        if(r.err){ er.textContent=CT(...PROMO_ERR[r.err]||PROMO_ERR.bad); er.hidden=false; btn.disabled=false; return; }
        ok(r.p); }); }); }
;
/* ===== js/track.js ===== */
/* TRAFFIC SOURCE TRACKING + META PIXEL (Ahmed 2026-12-18; both apps; rules in docs/RULES.md "Traffic source").
   - ?src=<place> in the address is read ONCE on the first visit and kept in es.src (first touch, never overwritten); none = direct.
   - It is sent with: the first open of a device (visit), account creation (js/sync.js syRegister), a subscription receipt (js/subs.js), and every in-app Share press.
   - Per account the server also counts the lessons opened (the first one has the time; a lesson once per account) and the shares (server: POST /track, dashboard: الإحصائيات > مصادر الزيارات).
   - Meta Pixel 1993262392057539 (the SAME pixel in Easy Study and Easy Words): PageView, CompleteRegistration (sign-up), Subscribe (receipt sent), ViewContent (a lesson opened), custom «Share».
     Only the source and a lesson id are sent to it, never a name, e-mail or phone. No internet / blocked = nothing happens (the app never waits for it). */
const PIXEL_ID='1993262392057539';
(function(){ try{ const s=new URLSearchParams(location.search).get('src'); if(s&&!localStorage.getItem('es.src')){ const v=String(s).trim().toLowerCase(); if(/^[\w.-]{1,40}$/.test(v)) localStorage.setItem('es.src',JSON.stringify({v,at:Date.now()})); } }catch(e){} })();
const trkSrc=()=>{ try{ return (JSON.parse(localStorage.getItem('es.src')||'null')||{}).v||''; }catch(e){ return ''; } };
// the pixel loader (Meta's standard snippet); fbq queues calls until the script has loaded
(function(f,b,e,v,n,t,s){ if(f.fbq) return; n=f.fbq=function(){ n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments); }; if(!f._fbq) f._fbq=n; n.push=n; n.loaded=!0; n.version='2.0'; n.queue=[];
  setTimeout(()=>{ try{ t=b.createElement(e); t.async=!0; t.src=v; s=b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t,s); }catch(x){} },2500); })(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');   // after the first screen is up (no loading page waits for it)
try{ fbq('init',PIXEL_ID); fbq('track','PageView'); }catch(e){}
const fbx=(ev,data,custom)=>{ try{ const d={...(data||{})}; const s=trkSrc(); if(s) d.source=s; fbq(custom?'trackCustom':'track',ev,d); }catch(e){} };
async function trkPost(kind,extra){ try{ await ESET_P; }catch(e){} const base=typeof API==='function'?API():''; if(!base) return;
  const h={'Content-Type':'application/json'}, s=typeof sySession==='function'?sySession():null; if(s&&s.token) h.Authorization='Bearer '+s.token;
  try{ fetch(base+'/track',{method:'POST',headers:h,keepalive:true,body:JSON.stringify({kind,src:trkSrc(),dev:typeof syDevice==='function'?syDevice():'',...(extra||{})})}).catch(()=>{}); }catch(e){} }
// the first open of this device (once)
(function(){ try{ if(localStorage.getItem('es.trkV')) return; localStorage.setItem('es.trkV','1'); }catch(e){ return; } setTimeout(()=>trkPost('visit'),1200); })();
// opened from the Home Screen (installed app): counted once per device (and the account is added the first time a parent is signed in there); dashboard الإشعارات > الإحصائيات
(function(){ try{ const sa=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches; if(!sa) return; setTimeout(()=>{ try{ const has=typeof sySession==='function'&&sySession()&&sySession().token, k=localStorage.getItem('es.trkI'); if(k==='2'||(k==='1'&&!has)) return; localStorage.setItem('es.trkI',has?'2':'1'); trkPost('install'); }catch(e){} },3000); }catch(e){} })();
/* app or website (2026-12-23, Ahmed): every start (and every return to the app) tells the server whether this device is open from the Home Screen («app») or in a browser tab («web»), at most once every 6 hours per mode
   (again at once when a parent signed in since). The server keeps the LAST time per device: dashboard الإحصائيات + the «الجهاز» column of المستخدمين (app / website / probably removed after 30 days without a Home Screen open). */
function trkOpen(){ try{ const mode=(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)?'app':'web', has=!!(typeof sySession==='function'&&sySession()&&sySession().token), k='es.trkO.'+mode;
  let o={}; try{ o=JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){}
  if(o.t&&Date.now()-o.t<6*36e5&&(o.s||!has)) return; localStorage.setItem(k,JSON.stringify({t:Date.now(),s:has?1:0})); trkPost('open',{mode}); }catch(e){} }
setTimeout(trkOpen,3500); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(trkOpen,800); });
function trackLesson(id){ if(!id) return; fbx('ViewContent',{content_ids:[String(id)],content_type:'lesson'}); trkPost('lesson',{lesson:String(id)}); }
function trackShare(){ fbx('Share',{},true); trkPost('share'); }
function trackSignup(){ fbx('CompleteRegistration'); }
function trackReceipt(value){ fbx('Subscribe',{value:+value||0,currency:'EGP'}); }
;
/* ===== js/push.js ===== */
/* NOTIFICATIONS (2026-11-09, Ahmed): a small bell on the subjects page lets a parent allow notifications on this device.
   Notifications are written and sent ONLY by hand from the admin page (admin.html -> الإشعارات); the app and the server never send by themselves.
   Needs settings "api" (the server keeps the devices) and the service worker (sw.js shows the message). iPhone / iPad: only when the app was added to the
   Home Screen (iOS 16.4+): then the bell shows a short "add to Home Screen" note instead. Looks: css/push.css. */
const PUSH={sub:null};
const PUT={
  ar:{on:'الإشعارات شغّالة. دوس تاني لو عايز توقفها',off:'فعّل الإشعارات',denied:'الإشعارات متقفلة من إعدادات المتصفح',ios:'عشان الإشعارات تشتغل على الآيفون / الآيباد: افتح قائمة المشاركة واختار "إضافة إلى الشاشة الرئيسية"، وافتح التطبيق منها وبعدين دوس على الجرس',fail:'مقدرناش نفعّل الإشعارات، جرّب تاني'},
  en:{on:'Notifications are on. Tap again to turn them off',off:'Turn on notifications',denied:'Notifications are blocked in the browser settings',ios:'On iPhone / iPad: open the Share menu, choose "Add to Home Screen", open the app from there, then tap the bell',fail:'Could not turn notifications on, try again'}};
const puT=()=>PUT.ar;   // the home page has no subject language yet: Egyptian Arabic (parents)
const puIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const puStandalone=()=>navigator.standalone===true||(matchMedia&&matchMedia('(display-mode: standalone)').matches);
const puCan=()=>!!API()&&'serviceWorker' in navigator&&esInstalled()&&/^https?:/.test(location.protocol)&&(puIOS()?true:('PushManager' in window&&'Notification' in window));
const puKey=k=>{ const p='='.repeat((4-k.length%4)%4), r=atob((k+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(r,c=>c.charCodeAt(0)); };
async function puReg(){ return navigator.serviceWorker.ready; }
async function puCurrent(){ try{ if(!('PushManager' in window)) return null; return await (await puReg()).pushManager.getSubscription(); }catch(e){ return null; } }
function puPaint(){ const b=$('#pushBtn'); if(!b) return; const on=!!PUSH.sub&&Notification.permission==='granted';
  b.classList.toggle('on',on); b.title=b.ariaLabel=on?puT().on:puT().off; }
async function puToggle(){
  const T=puT();
  if(puIOS()&&!puStandalone()) return message('🔔',T.ios);   // iOS only allows it from the Home Screen app
  if(PUSH.sub){ const e=PUSH.sub.endpoint; try{ await PUSH.sub.unsubscribe(); }catch(x){} PUSH.sub=null; apiCall('/push/unsub',{endpoint:e}); puPaint(); return; }
  if(Notification.permission==='denied') return message('🔔',T.denied);
  let step='الإذن';
  try{
    const perm=await Notification.requestPermission(); if(perm!=='granted'){ puPaint(); return message('🔔','الإذن = '+perm+': الإشعارات ما اتفعلتش'); }   // asked only now, after a tap
    step='مفتاح السيرفر'; const k=await apiCall('/push/key'); if(!k||!k.key) throw new Error('السيرفر ما ردّش أو مفتاح الإشعارات مش متضبط');
    step='تجهيز الـ service worker'; const reg=await Promise.race([puReg(),new Promise((_,no)=>setTimeout(()=>no(new Error('الـ service worker مش جاهز بعد ١٠ ثواني: اقفل التطبيق وافتحه تاني')),10000))]);
    step='الاشتراك عند Apple/Google'; const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:puKey(k.key)});
    step='حفظ الجهاز على السيرفر'; const r=await apiCall('/push/sub',{endpoint:s.endpoint}); if(!r||!r.ok) throw new Error('السيرفر رفض حفظ الجهاز'+(r&&r.error?' ('+r.error+')':''));
    PUSH.sub=s; try{ localStorage.setItem('es.pushEp',s.endpoint); }catch(x){} puPaint();
  }catch(e){ message('🔔',T.fail+'\n('+step+': '+String(e&&e.message||e).slice(0,100)+')'); }
}
/* «جرّب إشعار على الجهاز ده» (2026-12-22): shows the REAL state step by step (permission, worker, subscription, saved on the server, what Apple/Google answer to a test push) and renews a dead subscription by itself.
   Needed because the switch could look on while the server held no device (or a device that Apple no longer accepts). Returns the lines to show. */
async function puSelfTest(say){
  const L=[], add=t=>{ L.push(t); if(say) say(L.join('\n')); };
  try{
    if(typeof Notification==='undefined'||!('PushManager' in window)) return add('✘ الجهاز/المتصفح ده مش بيدعم الإشعارات (على الآيفون لازم من أيقونة الشاشة الرئيسية)'),L;
    add('١) إذن الإشعارات: '+Notification.permission); if(Notification.permission!=='granted') return add('✘ الإذن مش «granted»: فعّل المفتاح الأول'),L;
    const k=await apiCall('/push/key'); if(!k||!k.key) return add('✘ السيرفر ما ردّش أو مفتاح الإشعارات مش متضبط عليه'),L; add('٢) السيرفر رد بمفتاح الإشعارات ✔');
    const reg=await Promise.race([puReg(),new Promise((_,no)=>setTimeout(()=>no(new Error('الـ service worker مش جاهز بعد ١٠ ثواني')),10000))]); add('٣) الـ service worker شغّال ✔');
    const want=puKey(k.key); let sub=await reg.pushManager.getSubscription();
    const same=s=>{ const c=s&&s.options&&s.options.applicationServerKey; return !!c&&new Uint8Array(c).length===want.length&&new Uint8Array(c).every((v,i)=>v===want[i]); };
    const fresh=async why=>{ try{ if(sub) await sub.unsubscribe(); }catch(x){} sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want}); add('↻ اشتراك جديد اتعمل ('+why+')'); };
    if(!sub) await fresh('مكانش فيه اشتراك على الجهاز رغم إن المفتاح أخضر'); else if(!same(sub)) await fresh('الاشتراك القديم بمفتاح مختلف'); else add('٤) اشتراك الجهاز موجود ومطابق لمفتاح السيرفر ✔');
    PUSH.sub=sub;
    const save=async()=>{ const r=await apiCall('/push/sub',{endpoint:sub.endpoint}); return r&&r.ok; };
    if(!await save()) return add('✘ السيرفر رفض/ما حفظش الجهاز (/push/sub)'),L; add('٥) الجهاز اتحفظ على السيرفر ✔');
    let t=await apiCall('/push/selftest',{endpoint:sub.endpoint}); if(!t) return add('✘ السيرفر ما ردّش على التجربة'),L; if(!t.keys) return add('✘ مفاتيح VAPID مش متضبطة على السيرفر'),L;
    if(!t.stored){ await save(); }
    if([400,401,403,404,410].includes(t.status)){ add('٦) '+t.host+' ردّ '+t.status+(t.text?' ('+t.text+')':'')+' → بنجدّد الاشتراك'); await fresh('رد '+t.status); if(!await save()) return add('✘ مش قادر يحفظ الجهاز الجديد'),L; t=await apiCall('/push/selftest',{endpoint:sub.endpoint})||{status:0}; }
    if(t.status>=200&&t.status<300) add('✔ '+t.host+' قبل الإشعار (رد '+t.status+'): المفروض يظهر على الموبايل خلال ثواني. لو ما ظهرش: إعدادات الآيفون ← الإشعارات ← التطبيق، وتأكد إن «السماح بالإشعارات» شغّال.');
    else add('✘ '+t.host+' ردّ '+t.status+(t.text?' ('+t.text+')':'')+(t.status===0?' (مفيش رد)':''));
    puPaint();
  }catch(e){ add('✘ خطأ: '+String(e&&e.name||'')+' — '+String(e&&e.message||e).slice(0,140)); }
  return L; }
/* the bell on the home page (Ahmed 2026-11-17): shows the unread count and opens the notifications page (js/subs.js); it is there even when device notifications are not possible.
   The on / off switch moved into that page. */
function puBadge(){ const b=$('#pushBtn'); if(!b) return; const n=typeof subNews==='function'?subNews().length:0; let d=$('.pushdot',b);
  if(!n){ if(d) d.remove(); b.classList.remove('unread'); b.setAttribute('aria-label','الإشعارات'); return; }
  if(!d){ d=document.createElement('i'); d.className='pushdot'; b.appendChild(d); }
  d.textContent=n>99?'99+':(typeof num==='function'?num(n):n); b.classList.add('unread'); b.setAttribute('aria-label','الإشعارات ('+n+')'); }
/* saves this device on the server. When the server answers «new» for a device it already had, it had dropped it (Apple / Google said the subscription is dead): a fresh subscription is made and saved instead (2026-12-23). */
async function puSave(){ if(!PUSH.sub) return false; let r=await apiCall('/push/sub',{endpoint:PUSH.sub.endpoint}); if(!r||!r.ok) return false;
  let had=''; try{ had=localStorage.getItem('es.pushEp')||''; }catch(e){}
  if(r.isNew&&had===PUSH.sub.endpoint) try{ const k=await apiCall('/push/key'); if(k&&k.key){ const reg=await puReg(); await PUSH.sub.unsubscribe(); PUSH.sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:puKey(k.key)}); r=await apiCall('/push/sub',{endpoint:PUSH.sub.endpoint}); } }catch(e){ PUSH.sub=await puCurrent(); puPaint(); return false; }
  try{ if(r&&r.ok) localStorage.setItem('es.pushEp',PUSH.sub.endpoint); }catch(e){}
  return !!(r&&r.ok); }
/* a device subscribed with an OLD server key (or whose subscription ran out) can never receive anything, and the server drops it after the first failed push (2026-12-22):
   at every start the device's subscription is compared with the server's current key; when it differs it is renewed with the same permission (no new question). */
async function puFresh(){ try{
  const k=await apiCall('/push/key'); if(!k||!k.key||!PUSH.sub) return;
  const cur=PUSH.sub.options&&PUSH.sub.options.applicationServerKey, want=puKey(k.key), same=cur&&new Uint8Array(cur).length===want.length&&new Uint8Array(cur).every((v,i)=>v===want[i]);
  const gone=PUSH.sub.expirationTime&&PUSH.sub.expirationTime<Date.now();
  if(same&&!gone) return;
  try{ await PUSH.sub.unsubscribe(); }catch(x){}
  PUSH.sub=await (await puReg()).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want}); puPaint();
}catch(e){} }
async function puInit(){
  try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){}   // opening the app clears the icon's red dot (set by sw.js on a push)
  if($('#pushBtn')) return;
  const b=document.createElement('button'); b.id='pushBtn'; b.className='pushbtn rb'; b.type='button'; b.setAttribute('aria-label','الإشعارات');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/></svg>';
  b.addEventListener('click',()=>{ if(typeof notifsPage==='function') notifsPage(); }); $('#subjects').appendChild(b);
  puBadge(); pmFetch();   // the messages first: they never wait for the device's push set-up (serviceWorker.ready may stay pending for a long time while the app is still downloading)
  if(puCan()){ PUSH.sub=await puCurrent(); if(PUSH.sub&&Notification.permission==='granted'){ await puFresh(); if(PUSH.sub)PUSH.saved=await puSave(); } }   // links an already-subscribed device to the signed-in account (targeted notices)
}
// back to the app (an installed app is not restarted, only shown again): the bell gets the new messages at once and the icon's dot is cleared
document.addEventListener('visibilitychange',()=>{ if(document.hidden||!$('#pushBtn')) return; pmFetch(); try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){} });
/* THE MESSAGES in the notifications page (2026-12-08): the messages the admin sent (with their picture, if any) are listed in the app too, so a picture that the phone's
   banner does not show (iPhone) is still seen here. Fetched when the page opens / the home page starts, kept on the device (es.pushMsgs), read marks in es.pushSeen. */
function pmAll(){ try{ return JSON.parse(localStorage.getItem('es.pushMsgs')||'[]'); }catch(e){ return []; } }
function pmSeen(){ try{ return JSON.parse(localStorage.getItem('es.pushSeen')||'[]'); }catch(e){ return []; } }
function pmNotices(){ const S=new Set(pmSeen()); return pmAll().map(m=>({k:{id:'push',name:''},key:'m'+m.id,t:m.at,r:{st:'msg',seen:S.has(m.id),title:m.title,body:m.body,img:m.img,url:m.url,id:m.id}})); }
function pmMark(keys){ const S=new Set(pmSeen()); pmNotices().forEach(x=>{ if(!keys||keys.includes('push|'+x.key)) S.add(x.r.id); }); try{ localStorage.setItem('es.pushSeen',JSON.stringify([...S].slice(-200))); }catch(e){} }
async function pmFetch(){ try{ const r=await apiCall('/push/list'); if(r&&r.msgs){
  // a device that never saw a message before (new install): only messages older than a week count as read, so a message just sent still shows on the bell
  if(localStorage.getItem('es.pushMsgs')===null&&localStorage.getItem('es.pushSeen')===null) localStorage.setItem('es.pushSeen',JSON.stringify(r.msgs.filter(m=>Date.now()-m.at>7*864e5).map(m=>m.id)));
  localStorage.setItem('es.pushMsgs',JSON.stringify(r.msgs.map(m=>({...m,img:m.img?new URL(m.img,API()).href:''})))); if(typeof puBadge==='function') puBadge(); if(typeof nfSync==='function') nfSync(); } }catch(e){} }
/* a tap on a device notification while the app is open: the service worker (sw.js notificationclick) sends the link here and the app goes there without a reload.
   The link is ?go=... (js/deeplink.js, EasyStudy) or another address of this app. It answers on the port so the worker knows it was handled. */
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data; if(!d||d.type!=='es-go') return;
  try{ if(e.ports&&e.ports[0]) e.ports[0].postMessage('ok'); }catch(x){}
  try{ const u=new URL(d.url,location.href); if(u.origin!==location.origin) return;
    $$('.acctpage').forEach(p=>p.hidden=true);
    const go=u.searchParams.get('go');
    if(go&&typeof deepGo==='function') deepGo(go); else if(u.pathname+u.search!==location.pathname+location.search) location.href=u.href; }catch(x){} });
// the settings (api address) arrive a moment after the page opens
if(typeof ESET_P!=='undefined') ESET_P.then(()=>puInit()).catch(()=>{}); else puInit();

/* THE NOTIFICATIONS REMINDER (Ahmed 2026-11-20, changed 2026-12-23): one calm popup (parent-account look) asks to turn notifications on, in the INSTALLED app only.
   It first shows after sign-up, then AGAIN every 3 days counted from the LAST TIME THE POPUP WAS SHOWN (es.pushAskedAt), not from the last app open: a parent who opens after 5 days sees it at once, and the 3 days restart.
   It stops for good once notifications are on (permission granted + this device subscribed), and is never shown in a browser tab, when the browser blocked notifications, on the welcome / sign-up screens, or over a lesson (only on the subjects page).
   Both buttons just close it (the next one comes 3 days later); closing with X / outside counts too. Wording: both apps speak to a man (فعّل). */
const PU_EVERY=3*864e5;
async function puAsk(force){
  try{
    if(!puStandalone()||!puCan()||typeof coinPopPro!=='function'||!('Notification' in window)) return;
    if(Notification.permission==='denied') return;
    if(Notification.permission==='granted'&&(PUSH.sub||await puCurrent())) return;   // already on: the reminder is finished
    if(!force&&Date.now()-wlGet('es.pushAskedAt',0)<PU_EVERY) return;
    if(document.hidden||!wlGet('es.kid',0)) return;   // not signed up yet
    const sj=$('#subjects'); if(!sj||sj.hidden||getComputedStyle(sj).display==='none'||$('.overlay:not([hidden])')) return;   // only on the subjects page, never over another popup
    wlSet('es.pushAskedAt',Date.now());
    const man=document.documentElement.dataset.theme==='words', en='فعّل';
    const done=()=>{ coinClose(); };
    coinPopPro(`<div class="pu-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/></svg></div>
      <h2 class="outline">${en} الإشعارات</h2><p class="msg-text">${en} الإشعارات لتصلك الدروس الجديدة والمراجعات والاختبارات والعروض</p>
      <button class="pill" data-en>${en} الإشعارات</button><button class="pill cream" data-later>لاحقًا</button>`,p=>{
      $('[data-en]',p).addEventListener('click',async()=>{ done(); await puToggle(); });
      $('[data-later]',p).addEventListener('click',done); });
  }catch(e){}
}
// at every start (after the device state is known) and every return to the app: the reminder checks itself (puAsk decides if 3 days passed)
setTimeout(()=>{ try{ puAsk(); }catch(e){} },4000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(()=>{ try{ puAsk(); }catch(e){} },1500); });
;
/* ===== js/welcome.js ===== */
/* WELCOME + ACCOUNTS (Marwa 2026-11-05; redesigned 2026-11-11). ONE screen in stages: 1) "دخول ولي الأمر" = email and/or mobile (at least one, no parent name),
   known parent -> straight into the app (child picker when more than one child); new parent -> stage 2 opens below on the same page:
   the student (name, grade, curriculum; لغات -> school list + "إضافة مدرسة" popup that sends a WhatsApp request to the administration). Then the home page.
   Later: the profile button (home, bottom right, child's name beside it) opens the parent gate (Arabic number words, js/coins.js) and then the account page (children, profile, my subscriptions).
   SERVER (js/sync.js, when settings "api" is set): the email is confirmed with a code, children + progress are kept on the server too.
   LOCAL VERSION: everything is kept on this device (localStorage es.account / es.kids / es.kid). The server account (Cloudflare) replaces
   only acctSave / kidsSave later; the screens stay. Each child keeps its own stars, map place and opened lessons: the progress keys (KID_KEYS)
   are swapped when the child changes, so the rest of the app keeps reading its usual keys. */
const KID_KEYS=['zoom-stars','zoom-opened','zoom-last','zoom-vocab','es.unlocked','es.freeused'];   // es.freeused = the child's free picks (js/coins.js)
const wlGet=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } };
const wlSet=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} if(k==='es.kids'&&typeof swNeed==='function') setTimeout(swNeed,0); };
const acct=()=>wlGet('es.account',null), kids=()=>wlGet('es.kids',[]), kidNow=()=>{ const id=wlGet('es.kid',null), K=kids(); return K.find(k=>k.id===id)||K[0]||null; };
// the curriculum line of a pick, in Arabic (for the parent)
function currLabel(p){ if(!p||!CURR) return ''; const sc=p.school&&CURR.schools.find(s=>s.id===p.school), ty=CURR.types.find(t=>t.id===p.type); return sc?sc.ar:ty?ty.ar:''; }
const gradeLabel=g=>((CURR&&CURR.grades||[]).find(x=>x.id===g)||{}).ar||'';
// change child: keep the current child's progress under its own name, bring the other child's back, open the app again
function kidSwitch(id){ const cur=kidNow(); if(cur&&cur.id===id) return;
  try{ KID_KEYS.forEach(k=>{ const v=localStorage.getItem(k); if(cur){ if(v==null) localStorage.removeItem(kidKeyPrefix(cur)+k); else localStorage.setItem(kidKeyPrefix(cur)+k,v); }
    const n=localStorage.getItem(kidKeyPrefix(kids().find(x=>x.id===id))+k); if(n==null) localStorage.removeItem(k); else localStorage.setItem(k,n); }); }catch(e){}
  const kd=kids().find(k=>k.id===id); wlSet('es.kid',id); if(kd) currSave(kd.curr); location.reload(); }

/* ---------- the welcome steps ---------- */
const WL={step:'main',stage:1,pick:null,adding:false,login:null,pending:false};
const wlEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const wlDigits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
const wlSamePhone=(a,b)=>{ a=wlDigits(a); b=wlDigits(b); return a.length>=8&&b.length>=8&&a.slice(-10)===b.slice(-10); };
const wlSameId=(a,b)=>!!a&&!!b&&((!!a.email&&!!b.email&&a.email.toLowerCase()===b.email.toLowerCase())||wlSamePhone(a.phone,b.phone));
// a wrong / missing field: THAT field turns red, shakes and gets the focus; the message shows under the form (Marwa 2026-11-05, every form)
function wlBad(f,name,msg){ const er=$('.wl-err',f); $$('.bad',f).forEach(x=>x.classList.remove('bad')); if(er){ er.textContent=msg; er.hidden=false; }
  const i=name&&f[name]; if(!i) return; i.classList.add('bad'); i.focus(); if(anim) G.fromTo(i,{x:0},{x:8,duration:.06,repeat:5,yoyo:true,clearProps:'transform'});
  i.addEventListener('input',()=>{ i.classList.remove('bad'); if(er) er.hidden=true; },{once:true}); }
// the short app description (Marwa 2026-11-05/06): on the loading screen (index.html #splashName .ldab, first load only), big on the first stage, small later
function wlAbout(sz='sm'){ return `<div class="wl-about ${sz}" dir="rtl"><p class="wl-tag">مذاكرة أولى ابتدائي بلعبة مسلية للأطفال</p><ul class="wl-pts"><li>شرح الدرس</li><li>تحفيظ الكلمات</li><li>تدريب الأسئلة</li></ul></div>`; }
function wlHead(ar,en){ return `<h2 class="wl-h"><span>${ar}</span><small>${en}</small></h2>`; }
// autofocus (Ahmed 2026-11-07): a form opens with the cursor in its first EMPTY required field; Enter moves to the next empty one, the last one submits
function wlFocus(f){ if(!f) return; const ins=[...f.querySelectorAll('input[required]')], first=ins.find(i=>!i.value.trim());
  ins.forEach(i=>i.addEventListener('keydown',e=>{ if(e.key!=='Enter') return; const nx=ins.slice(ins.indexOf(i)+1).find(x=>!x.value.trim()); if(nx){ e.preventDefault(); nx.focus(); } }));
  if(first) setTimeout(()=>{ try{ first.focus({preventScroll:true}); const n=first.value.length; first.setSelectionRange&&first.type!=='email'&&first.setSelectionRange(n,n); }catch(_){} },120); }
function wlGo(step){ WL.step=step; wlDraw(); }
// a child's round picture: its first letter on a colour (same child = same colour)
const AVC=['#F27A0C','#2DAE8A','#3F8FE0','#E0508A','#8A5CD6','#D9A400'];
const wlAv=k=>{ let h=0; for(const c of String(k.id||k.name)) h=(h*31+c.charCodeAt(0))%997; return `<i class="wl-av" style="--av:${AVC[h%AVC.length]}">${wlEsc([...String(k.name||'?')][0])}</i>`; };
const wlTypeOn=t=>!((typeof ESET!=='undefined'&&ESET&&ESET.currOff)||{})[t.id];   // admin switch (dashboard > إعدادات التطبيق > المناهج)
const wlTypeLabel=t=>t.id==='private'?'لغات':t.ar;
function wlDraw(){
  const b=$('#wlBody'); $('#wlBack').hidden=!(WL.adding||WL.step==='code'); $('#welcome').dataset.step=WL.step==='main'&&!WL.adding&&WL.stage===1?'curr':'form';   // big logo on the first stage, smaller later (css/welcome.css)
  if(WL.step==='code') syDrawCode(b);
  else if(WL.step==='pick') wlPicker(b);
  else wlMain(b);
  b.insertAdjacentHTML('afterbegin',wlBrand());   // the app logo at the top of the soft card (Ahmed 2026-11-19)
  pop('#wlBody > *, #wlBody form > *',{y:16});
}
// the logo of the app (the same block that used to sit on the game background), now inside the white login card; hidden outside by css/account.css
function wlBrand(){ const l=$('#welcome .wl-logo'); return l?`<div class="wl-brand" aria-hidden="true">${l.innerHTML.replace(/ id="[^"]*"/g,'')}</div>`:''; }
function wlMain(b){
  const ed=WL.edit&&kids().find(k=>k.id===WL.edit), onlyKid=WL.adding||!!ed, L=WL.login||(WL.login={email:'',phone:''}), reg=WL.stage>1;
  let h=onlyKid?'':wlAbout(reg?'sm':'');
  if(!onlyKid){
    h+=wlHead('ادخل بحسابك أو سجّل حساب جديد','Log in or sign up')+(reg?'':'<p class="wl-sub">اكتب إيميلك أو رقم موبايلك. لو مفيش حساب هنعمله لك تلقائيًا في خطوة واحدة</p>')+(reg&&WL.newAcct?'<p class="wl-nreg">هذا الحساب غير مسجل، سيتم تسجيل حساب جديد</p>':'')+(reg?`<div class="wl-sum"><span dir="ltr">${wlEsc([L.email,L.phone].filter(Boolean).join('  ·  '))}</span><button type="button" class="pill cream wl-chip wl-chg">تعديل</button></div>`+(WL.newAcct?'<p class="wl-nreg wl-nchk">برجاء التأكد من البيانات</p>':''):
    `<form class="wl-form wl-login" novalidate>
      <label><span>البريد الإلكتروني <small>Email</small></span><input name="email" type="email" dir="ltr" autocomplete="email" inputmode="email" value="${wlEsc(L.email)}"></label>
      <div class="wl-or" aria-hidden="true"><span>أو</span></div>
      <label><span>رقم الموبايل <small>Mobile</small></span><input name="phone" type="tel" dir="ltr" autocomplete="tel" inputmode="tel" value="${wlEsc(L.phone)}"></label>
      <p class="wl-err" hidden></p>
      <button class="pill wl-big wl-go" type="submit"><span class="wl-ar">متابعة</span><small>Continue</small></button></form>`);
  }
  if(onlyKid||reg) h+=wlStudentHTML(ed);
  b.innerHTML=h;
  if(!onlyKid&&!reg){
    const f=$('.wl-login',b); f.addEventListener('submit',e=>{ e.preventDefault(); const v=n=>f[n].value.trim(), er=$('.wl-err',b);
      const bad=!v('email')&&!v('phone')?['email','اكتب الإيميل أو رقم الموبايل (واحد على الأقل)']:v('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))?['email','البريد الإلكتروني مش مكتوب صح']:v('phone')&&!/^[+0-9٠-٩ ]{8,16}$/.test(v('phone'))?['phone','رقم الموبايل مش مكتوب صح']:null;
      if(bad) return wlBad(f,...bad);
      const go=$('.wl-go',b); go.disabled=true, id={email:v('email'),phone:v('phone')};
      wlLogin(id,t=>{ er.textContent=t; er.hidden=false; go.disabled=false; }); });
    wlFocus(f);
  } else { const c=$('.wl-chg',b); if(c) c.addEventListener('click',()=>{ WL.stage=1; wlDraw(); }); wlStudentBind(b,ed); }
}
// the parent's login: known on this device -> in; server on + email -> a code (js/sync.js); otherwise the student stage opens below
function wlLogin(id,err){
  WL.login=id; const ex=acct();
  if(ex&&wlSameId(ex,id)&&kids().length) return wlEnter();
  acctSubmit(id,err);
}
// a known parent: one child = straight into the app, more = the child picker
function wlEnter(){ const K=kids(); if(!K.length) return; WL.stage=1; WL.adding=false; wlGo('pick'); }   // an existing account: always the student chooser (name + picture, or add a new student)
function wlPicker(b){ const K=kids();
  b.innerHTML=wlHead('مين اللي هيتعلم؟','Who\'s learning?')+`<div class="wl-pick">${K.map(k=>`<button type="button" class="wl-who" data-kid="${k.id}">${wlAv(k)}<b>${wlEsc(k.name)}</b><small>${wlEsc(gradeLabel(k.grade))}</small></button>`).join('')}
    <button type="button" class="wl-who wl-newkid"><i class="wl-av wl-plus">${ICON.plus}</i><b>إضافة طالب جديد</b></button></div>`;
  $$('[data-kid]',b).forEach(x=>x.addEventListener('click',()=>{ const id=x.dataset.kid, cur=kidNow(); if(cur&&cur.id===id){ openSubjects(); pop('#subjects .top > *',{y:-20}); } else kidSwitch(id); }));
  $('.wl-newkid',b).addEventListener('click',()=>{ WL.adding=true; WL.fromPick=true; WL.edit=null; WL.draft=null; WL.grade=null; WL.pick=null; WL.step='main'; wlDraw(); }); }
// the student form (stage 2, add a child, edit a child): name, grade, curriculum; لغات -> the school list
function wlSchoolName(id){ const s=id&&CURR&&CURR.schools.find(x=>x.id===id); return s?s.ar:''; }
// "اختر مدرسة": one button -> a popup list of the schools; "إضافة مدرسة" + "دعوة مدرسة" buttons at the end (registration AND edit child)
function wlSchoolList(btn){
  const host=btn.parentNode; host.classList.add('wl-ddhost');
  const rev=()=>setTimeout(()=>{ try{ btn.scrollIntoView({block:'start',behavior:'smooth'}); }catch(e){} },30);   // the list opens fully in view: the page scrolls so the school button sits at the top
  let d=$('.wl-dd',host); if(d){ d.hidden=!d.hidden; if(!d.hidden) rev(); return; }
  const C=CURR||{schools:[]}, cur=(WL.pick||{}).school;
  const WAI='<svg viewBox="0 0 24 24"><path d="M12 2.5a9.4 9.4 0 0 0-8 14.3L2.6 21.5l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm4.200 11.500c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-1.300-.6-2.200-1.200-3-2.600-.2-.4.200-.4.600-1.200.1-.1 0-.3 0-.4l-.7-1.700c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.300-.9 2.100 0 .9.4 1.800 1 2.500 1.100 1.500 2.500 2.600 4.300 3.300 1.600.6 2.200.5 3 .4.6-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200-.1-.1-.2-.2-.5-.3z"/></svg>';
  d=el('div','wl-dd',`${C.schools.map(s=>`<button type="button" class="wl-ddi${cur===s.id?' on':''}" data-school="${s.id}">${s.ar}</button>`).join('')}<div class="wl-ddbar"><button type="button" class="wl-sbtn wl-addsch">${ICON.plus}<span>إضافة مدرسة</span></button><button type="button" class="wl-sbtn wl-invsch">${WAI}<span>دعوة مدرسة</span></button></div>`);
  host.append(d); rev();
  document.addEventListener('click',e=>{ if(!d.contains(e.target)&&e.target!==btn) d.hidden=true; });
  $$('[data-school]',d).forEach(x=>x.addEventListener('click',()=>{ WL.pick={type:'private',school:x.dataset.school}; btn.textContent=wlSchoolName(x.dataset.school); btn.classList.add('on'); $$('.wl-ddi',d).forEach(y=>y.classList.toggle('on',y===x)); d.hidden=true;
    const ek=WL.edit&&kids().find(k=>k.id===WL.edit), granted=!!(ek&&ek.curr&&ek.curr.school===x.dataset.school&&ek.curr.grant);
    if(typeof schoolNeedsPerm==='function'&&schoolNeedsPerm(x.dataset.school)&&!granted) wlPermPop(x.dataset.school);
    if(typeof codeSchoolAsk==='function') codeSchoolAsk(x.dataset.school,WL.edit||''); }));   // the school has a code group -> «عندك كود؟» (js/coins.js)
  const iv=$('.wl-invsch',d); if(iv) iv.addEventListener('click',()=>{ const S=typeof CS==='function'?CS():{}, link=S.shareUrl||location.origin+location.pathname.replace(/[^/]*$/,'');
    location.href='https://wa.me/?text='+encodeURIComponent(waText('invite',{link})); });
  const ad=$('.wl-addsch',d); if(ad) ad.addEventListener('click',()=>{ d.hidden=true; wlSchoolPop(); });
}
/* a school that needs the school's permission (dashboard: المناهج والمدارس > محتاجة سماح): an OFFICIAL popup (a white card like the account pages, not the game popup) with one button that opens the parent's own
   WhatsApp with the request already written; the parent picks the school's contact and sends. The pick stays; the school's own books open when the admin grants THIS student (users table). */
function wlPermPop(id){
  let o=$('#permPop'); if(!o){ o=el('div','offback',''); o.id='permPop'; o.setAttribute('role','dialog'); document.body.append(o); o.addEventListener('click',e=>{ if(e.target===o) o.hidden=true; }); }
  const S=typeof CS==='function'?CS():{}, link=S.shareUrl||location.origin+location.pathname.replace(/[^/]*$/,''), name=S.appName||'EasyStudy';
  const msg=waText('perm',{app:name,link,school:wlSchoolName(id)});
  o.innerHTML=`<section class="ac-card offpop"><h3>${wlEsc(wlSchoolName(id))}</h3><p class="offt">اطلب من المدرسة السماح لك</p>
    <button type="button" class="pill green off-wa">${typeof SHAPPS!=='undefined'?SHAPPS[0][4]:''}<span>إرسال على واتساب</span></button><button type="button" class="pill cream off-x">تمام</button></section>`;
  $('.off-x',o).addEventListener('click',()=>o.hidden=true);
  $('.off-wa',o).addEventListener('click',()=>{ if(typeof shareGo==='function') shareGo('wa',msg,''); else window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank'); });
  o.hidden=false; }
function wlStudentHTML(ed){
  const G=(CURR&&CURR.grades)||[{id:'p1',ar:'الصف الأول الابتدائي',open:true}], C=CURR||{types:[],schools:[]}, gr=WL.grade||(ed&&ed.grade)||G[0].id, pk=WL.pick||{}, priv=pk.type==='private';
  if(WL.draft==null&&ed) WL.draft=ed.name;
  return wlHead(ed?'تعديل حساب الطفل':'تسجيل الطالب',ed?'Edit child':'Student')+`<form class="wl-form wl-stu" novalidate>
    <label><span>اسم الطالب <small>Student's name</small></span><input name="kid" autocomplete="off" value="${wlEsc(WL.draft||'')}" required></label>
    <div class="wl-field"><span>السنة الدراسية <small>Grade</small></span><div class="wl-chips">${G.map(g=>`<button type="button" class="pill cream wl-chip${g.id===gr?' on':''}" data-grade="${g.id}"${g.open?'':' disabled'}>${g.ar}</button>`).join('')}</div></div>
    <div class="wl-field"><span>المنهج <small>Curriculum</small></span><div class="wl-chips">${C.types.map(t=>`<button type="button" class="pill cream wl-chip${pk.type===t.id?' on':''}" data-type="${t.id}"${wlTypeOn(t)||pk.type===t.id?'':' disabled'}>${wlTypeLabel(t)}${wlTypeOn(t)?'':' <small>قريبًا</small>'}</button>`).join('')}</div></div>
    ${priv?`<div class="wl-field wl-schools2"><span class="wl-sh">المدرسة <small>لتوافق كتب المستوى الرفيع AL</small></span><div class="wl-chips col"><button type="button" class="pill cream wl-chip wl-pickschool${pk.school?' on':''}">${wlSchoolName(pk.school)||'اختر مدرسة'}</button></div></div>`:''}
    <p class="wl-err" hidden></p>
    <button class="pill wl-big wl-go green" type="submit">${ed?'<span class="wl-ar">حفظ</span><small>Save</small>':'<span class="wl-ar">يلا نبدأ</span><small>Let\'s go</small>'}</button></form>`; }
function wlStudentBind(b,ed){
  const G=(CURR&&CURR.grades)||[{id:'p1'}], f=$('.wl-stu',b);
  $('input[name=kid]',b).addEventListener('input',e=>WL.draft=e.target.value);
  $$('[data-grade]',b).forEach(x=>x.addEventListener('click',()=>{ WL.grade=x.dataset.grade; $$('[data-grade]',b).forEach(y=>y.classList.toggle('on',y===x)); }));
  $$('[data-type]',b).forEach(x=>x.addEventListener('click',()=>{ WL.pick={type:x.dataset.type}; WL.draft=f.kid.value; wlDraw(); }));
  const ps=$('.wl-pickschool',b); if(ps) ps.addEventListener('click',()=>wlSchoolList(ps));
  f.addEventListener('submit',e=>{ e.preventDefault(); const n=f.kid.value.trim(), pk=WL.pick;
    if(!n) return wlBad(f,'kid','اكتب اسم الطالب');
    if(!pk) return wlBad(f,null,'اختار المنهج');
    if(pk.type==='private'&&!pk.school) return wlBad(f,null,'اختار المدرسة (أو اطلب إضافة مدرستك)');
    const gr=WL.grade||(ed&&ed.grade)||G[0].id;
    if(ed){ kidSave(ed.id,{name:n,grade:gr,curr:(ed.curr&&ed.curr.grant&&pk.school&&ed.curr.school===pk.school)?{...pk,grant:1}:pk}); if(typeof codePendSet==='function') setTimeout(()=>codePendSet(ed.id),1500); return; }
    const kd={id:'k'+Date.now().toString(36),name:n,grade:gr,curr:pk,term:termActive(),created:new Date().toISOString()};
    // a different parent than the one kept on this device: that device list starts again (the server brings its own children back)
    const A0=acct(), other=!WL.adding&&A0&&!wlSameId(A0,WL.login);
    const go=()=>{
        if(other){ wlSet('es.kids',[]); wlSet('es.kid',null); }
        if(!WL.adding&&!(acct()&&wlSameId(acct(),WL.login))) wlSet('es.account',{email:WL.login.email,phone:WL.login.phone,created:new Date().toISOString(),...(WL.pending?{pending:true}:{})});
      const K=kids(), first=!K.length; K.push(kd); wlSet('es.kids',K); syPushKids();
    if(typeof codePendSet==='function') codePendSet(kd.id);   // a school code typed during registration is redeemed for this student (js/coins.js)
    if(first){ wlSet('es.kid',kd.id); currSave(kd.curr); currApply(kd.curr); WL.adding=false; WL.stage=1; kidPaint(); openSubjects(); pop('#subjects .top > *',{y:-20}); if(typeof puAsk==='function') setTimeout(puAsk,700); }   // the first child keeps the progress already on this device
    else kidSwitch(kd.id); };
    // a NEW parent (not on the server yet): the account is created now, with this first student, then the app opens (js/sync.js syRegister)
    if(WL.newAcct&&!WL.adding){ const btn=$('button[type=submit]',f), er=$('.wl-err',f); btn.disabled=true;
      syRegister(kd,m=>{ er.textContent=m; er.hidden=false; }).then(ok=>{ btn.disabled=false; if(ok){ WL.newAcct=false; go(); } }); return; }
    go(); });
  wlFocus(f);
}
// "إضافة مدرسة": 4 fields -> a WhatsApp message to the administration (settings "whatsapp" = their number, set in admin.html; none = the parent picks the contact)
function wlSchoolPop(){
  let o=$('#schPop'); if(!o){ o=el('div','offback',''); o.id='schPop'; o.setAttribute('role','dialog'); document.body.append(o); o.addEventListener('click',e=>{ if(e.target===o) o.hidden=true; }); }
  // the parent-facing popup: the same white professional card as the account pages (css/account.css .offpop), never the game popup
  o.innerHTML=`<section class="ac-card offpop schpop"><button type="button" class="offx" aria-label="Close">${ICON.close}</button><h3>إضافة مدرسة</h3><form class="wl-form" novalidate>
    <label><span>اسم المدرسة</span><input name="school" autocomplete="off" required></label>
    <label><span>اسم المسؤول</span><input name="who" autocomplete="off" required></label>
    <label><span>وظيفة المسؤول</span><input name="job" autocomplete="off" required></label>
    <label><span>رقم المسؤول</span><input name="tel" type="tel" dir="ltr" autocomplete="tel" inputmode="tel" required></label>
    <p class="wl-err" hidden></p>
    <button class="pill green off-wa" type="submit">${typeof SHAPPS!=='undefined'?SHAPPS[0][4]:''}<span>إرسال على واتساب</span></button></form></section>`;
  $('.offx',o).addEventListener('click',()=>o.hidden=true);
  const f=$('form',o); f.addEventListener('submit',e=>{ e.preventDefault(); const v=n=>f[n].value.trim();
    const bad=!v('school')?['school','اكتب اسم المدرسة']:!v('who')?['who','اكتب اسم المسؤول']:!v('job')?['job','اكتب وظيفة المسؤول']:!v('tel')?['tel','اكتب رقم المسؤول']:null;
    if(bad) return wlBad(f,...bad);
    const msg=waText('school',{school:v('school'),who:v('who'),job:v('job'),tel:v('tel')}),
      num=wlDigits((typeof ESET!=='undefined'&&ESET&&ESET.whatsapp)||'');
    window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank'); o.hidden=true; });
  o.hidden=false; wlFocus(f);
}
$('#wlBack').addEventListener('click',()=>{ if(WL.fromPick&&WL.adding){ WL.fromPick=false; WL.adding=false; WL.edit=null; wlGo('pick'); } else if(WL.step==='code'){ WL.stage=1; wlGo('main'); } else if(WL.adding){ WL.adding=false; WL.edit=null; openSubjects(); } });
function openWelcome(adding){ WL.fromPick=false; WL.adding=!!adding; WL.edit=null; WL.draft=null; WL.grade=null; WL.stage=1; WL.login=null; WL.pending=false; WL.newAcct=false; WL.pick=null; WL.step='main'; show('welcome'); wlDraw(); }
// edit a child (name, grade, curriculum / school): the student form filled in
// LANDING PAGE (2026-12-12): a logged-out visitor in a normal browser (NOT the installed home-screen app) first sees the landing page (landing/); the welcome / login page is already open behind it
function landingOrWelcome(){
  openWelcome();
  try{ const st=navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia('(display-mode: '+m+')').matches)||/^android-app:/.test(document.referrer||'');
    if(st||!/^https?:/.test(location.protocol)) return;
    const l=document.createElement('link'); l.rel='stylesheet'; l.href='landing/landing.css'; document.head.append(l);
    const j=document.createElement('script'); j.src='landing/landing.js'; j.onload=()=>{ if(window.landingOpen) landingOpen(); }; document.head.append(j); }catch(e){} }
function openKidEdit(id){ const k=kids().find(x=>x.id===id); if(!k) return; WL.adding=true; WL.edit=id; WL.draft=null; WL.grade=null; WL.pick=k.curr; WL.step='main'; show('welcome'); wlDraw(); }
// save an edited child: progress stays (it belongs to the child, not to the curriculum); the active child's subjects / tabs follow the new curriculum
function kidSave(id,ch){ const K=kids(), k=K.find(x=>x.id===id); if(!k) return; Object.assign(k,ch); wlSet('es.kids',K); if(typeof syPushKids==='function') syPushKids();
  WL.edit=null; WL.adding=false; const cur=kidNow(); if(cur&&cur.id===id){ currSave(k.curr); setTimeout(()=>location.reload(),300); } else { kidPaint(); openSubjects(); } }

/* ---------- delete a student (Ahmed 2026-11-21): the trash icon on the student's picture in the account page -> a confirmation popup -> the server removes the student and their data
   (progress, subscriptions, unlocks) in both apps; the parent, the other students and the credits balance stay. Signed in: the server answers first, nothing is changed here if it fails. ---------- */
function kidDeleteAsk(id){ const k=kids().find(x=>x.id===id); if(!k||typeof coinPopPro!=='function') return;
  coinPopPro(`<h2 class="outline">حذف الطالب</h2><p class="msg-text">هيتم حذف الطالب «${wlEsc(k.name)}» وكل تقدمه واشتراكاته نهائيًا، ومفيش رجوع. حساب ولي الأمر والطلاب التانيين مش هيتأثروا.</p><p class="wl-err kd-err" hidden></p>
    <button class="pill kd-yes" data-yes>حذف الطالب</button><button class="pill cream" data-no>إلغاء</button>`,p=>{
    $('[data-no]',p).addEventListener('click',()=>coinClose());
    const yes=$('[data-yes]',p), er=$('.kd-err',p); yes.addEventListener('click',async()=>{ yes.disabled=true; er.hidden=true;
      const s=typeof sySession==='function'&&sySession();
      if(s&&s.token){ const r=await syCall('/kids/'+id,null,'DELETE'); if(!r||!r.j.ok){ er.textContent=r?'ما اتحذفش، جرّب تاني':'مفيش اتصال بالإنترنت، جرّب تاني'; er.hidden=false; yes.disabled=false; return; } }
      kidDeleted(id); }); }); }
// take the student off this device (also used when the server says another device already deleted it)
function kidDeleted(id){ const cur=kidNow(), was=cur&&cur.id===id, K=kids().filter(x=>x.id!==id);
  wlSet('es.kids',K);
  try{ const gone=[]; for(let i=0;i<localStorage.length;i++){ const n=localStorage.key(i); if(n&&(n.indexOf('es.kid.'+id+'.')===0||n==='es.progAt.'+id)) gone.push(n); } gone.forEach(n=>localStorage.removeItem(n)); }catch(e){}
  if(!was){ if(typeof coinClose==='function') coinClose(); kidMenu(); return; }
  // the active student is gone: clear this device's loose progress, then open the first one left (the welcome page when nobody is left)
  try{ KID_KEYS.forEach(x=>localStorage.removeItem(x)); }catch(e){}
  if(K.length){ const n=K[0]; try{ KID_KEYS.forEach(x=>{ const g=localStorage.getItem(`es.kid.${n.id}.${x}`); if(g!=null) localStorage.setItem(x,g); }); }catch(e){} wlSet('es.kid',n.id); currSave(n.curr); }
  else { wlSet('es.kid',null); try{ localStorage.removeItem('es.curr'); }catch(e){} }
  location.reload(); }

/* ---------- profile button (home, bottom right) -> parent gate -> the account page ---------- */
function kidPaint(){ const k=kidNow(), b=$('#kidBtn'); if(!b) return; b.hidden=!k; if(k) $('#kidName').textContent=k.name; }
const ACH={ user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.6-7 8-7s8 2.5 8 7"/></svg>', card:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18M7 15h3"/></svg>',
  inv:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.8 2.9-6 6.5-6s6.5 2.2 6.5 6M19 8v6M16 11h6"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/></svg>',
  coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.6-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.5 2.5 1.5 2.5-.5 2.5-1.5"/></svg>', out:'<svg viewBox="0 0 24 24"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>' };
const wlRow=(cls,ic,ar,note)=>`<button class="arow ${cls}"><i>${ic}</i><b>${ar}</b>${note?`<em>${note}</em>`:''}<s></s></button>`;
function kidMenu(){
  let o=$('#acctPage'); if(!o){ o=el('div','acctpage',''); o.id='acctPage'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Account'); document.body.append(o); }
  const a=acct()||{}, cur=kidNow();
  o.innerHTML=`<div class="ac-top"><button class="rb ac-back" aria-label="Back">${ICON.back}</button><h2>حسابي</h2></div>
    <div class="ac-in"><section class="ac-card ac-me"><i class="ac-meic">${ACH.user}</i><div><b>ولي الأمر</b>${[(a.email&&!/@phone\.local$/.test(a.email))?a.email:'',a.phone].filter(Boolean).map(x=>`<small dir="ltr">${wlEsc(x)}</small>`).join('')}</div></section>
    <section class="ac-card"><h3>الطلاب</h3><div class="ac-kids">${kids().map(k=>`<div class="ac-kid${cur&&k.id===cur.id?' on':''}"><button class="ac-pic" data-kid="${k.id}" aria-label="${wlEsc(k.name)}">${wlAv(k)}</button><button class="ac-pen" data-edit="${k.id}" aria-label="Edit ${wlEsc(k.name)}">${ICON.pencil}</button><button class="ac-del" data-del="${k.id}" aria-label="Delete ${wlEsc(k.name)}">${ACH.trash}</button><b>${wlEsc(k.name)}</b><small>${wlEsc(gradeLabel(k.grade))}</small></div>`).join('')}
      <div class="ac-kid"><button class="ac-pic ac-add" aria-label="Add a child">${ICON.plus}</button><b>إضافة طالب</b></div></div></section>
    <div class="arows">${wlRow('ac-prof',ACH.user,'الملف الشخصي','')}${typeof invitePage==='function'?wlRow('ac-inv',ACH.inv,'دعوة صديق',''):''}${(typeof subIsOn==='function'&&(subIsOn()||subHasAny()))?wlRow('ac-subs',ACH.card,'اشتراكاتي',''):''}${wlRow('ac-news',ACH.bell,'الإشعارات',subNews().length?num(subNews().length)+' جديد':'')}${typeof acctExtraRows==='function'?acctExtraRows():''}</div></div>`;
  $('.ac-back',o).addEventListener('click',()=>o.hidden=true);
  $$('[data-kid]',o).forEach(b=>b.addEventListener('click',()=>{ o.hidden=true; kidSwitch(b.dataset.kid); }));
  $$('[data-edit]',o).forEach(b=>b.addEventListener('click',()=>{ o.hidden=true; openKidEdit(b.dataset.edit); }));
  $$('[data-del]',o).forEach(b=>b.addEventListener('click',()=>kidDeleteAsk(b.dataset.del)));
  $('.ac-add',o).addEventListener('click',()=>{ o.hidden=true; openWelcome(true); });
  $('.ac-prof',o).addEventListener('click',profilePage);
  { const sb=$('.ac-subs',o); if(sb) sb.addEventListener('click',subsPage); }
  $('.ac-news',o).addEventListener('click',notifsPage);
  { const ib=$('.ac-inv',o); if(ib) ib.addEventListener('click',invitePage); }
  if(typeof acctExtraBind==='function') acctExtraBind(o);   // the other app's own rows (Easy Words: the report)
  syMenuButtons(o,()=>o.hidden=true);   // confirm the email / sign out (server only, js/sync.js)
  o.hidden=false; pop('.ac-card, .arow',{y:14});
}
/* ---------- the profile page (Ahmed 2026-11-16): the parent's email and mobile, both editable, and the notices on / off. Saved to the account on the server (PUT /me) and on this device ---------- */
const PROF_ERR={'bad-email':'الإيميل مش مكتوب صح','need-contact':'لازم إيميل أو موبايل واحد على الأقل','email-taken':'الإيميل ده مسجل لحساب تاني','phone-taken':'الموبايل ده مسجل لحساب تاني','blocked':'الحساب ده موقوف'};
function profilePage(){
  let o=$('#profPage'); if(!o){ o=el('div','acctpage',''); o.id='profPage'; o.setAttribute('role','dialog'); document.body.append(o); }
  const a=acct()||{}, on=a.notify!==false;
  o.innerHTML=`<div class="ac-top"><button class="rb pf-back" aria-label="Back">${ICON.back}</button><h2>الملف الشخصي</h2></div>
    <div class="ac-in"><section class="ac-card"><form class="wl-form pf-form" autocomplete="off" novalidate>
      <label class="pf-f"><span>الإيميل</span><input name="email" type="email" dir="ltr" autocomplete="email" inputmode="email" value="${wlEsc((a.email&&!/@phone\.local$/.test(a.email))?a.email:'')}"></label>
      <label class="pf-f"><span>رقم الموبايل</span><input name="phone" type="tel" dir="ltr" autocomplete="tel" inputmode="tel" value="${wlEsc(a.phone||'')}"></label>
      <div class="pf-g"><span class="pf-l">الإشعارات</span><label class="pf-sw"><input name="notify" type="checkbox"${on?' checked':''}><i></i><span>استقبال الإشعارات على التطبيق والإيميل</span></label></div>
      <p class="wl-err pf-err" hidden></p><p class="pf-ok" hidden>اتحفظ</p>
      <button class="pill green pf-save" type="submit">حفظ</button></form></section></div>`;
  $('.pf-back',o).addEventListener('click',()=>o.hidden=true);
  const f=$('.pf-form',o), er=$('.pf-err',o), ok=$('.pf-ok',o), bad=t=>{ er.textContent=t; er.hidden=false; ok.hidden=true; };
  f.addEventListener('submit',async e=>{ e.preventDefault(); er.hidden=true; ok.hidden=true;
    const email=f.elements.email.value.trim(), phone=f.elements.phone.value.trim(), notify=f.elements.notify.checked;
    if(!email&&!phone) return bad(PROF_ERR['need-contact']); if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(PROF_ERR['bad-email']);
    const s=typeof sySession==='function'&&sySession();
    if(s&&s.token){ const r=await syCall('/me',{email,phone,notify},'PUT'); if(!r) return bad('مفيش اتصال بالإنترنت، جرب تاني'); if(!r.j.ok) return bad(PROF_ERR[r.j.error]||'ما اتحفظش، جرب تاني'); }
    wlSet('es.account',{...(acct()||{}),email,phone,notify}); window.ACCOUNT={...acct(),id:(s&&s.id)||(acct()||{}).id,...(s&&s.token?{token:s.token}:{})};
    ok.hidden=false; });
  o.hidden=false; pop('.ac-card',{y:14}); }
$('#kidBtn').addEventListener('click',()=>parentGate(kidMenu));
// hooks for other parts (coins.js reads window.ACCOUNT / window.CHILD): {id,...} of the parent and the active child
// signed in to the server (js/sync.js es.session): id = the server's parent id (share links carry it), token for the API calls
window.ACCOUNT=(()=>{ const a=acct(), s=wlGet('es.session',null); return a?{...a,id:(s&&s.id)||a.id||a.email||'local',...(s&&s.token?{token:s.token}:{})}:null; })(); window.CHILD=kidNow();
;
/* ===== js/sync.js ===== */
/* ACCOUNT SERVER SYNC (Marwa 2026-11-05: the parent's account is confirmed with a code sent to the email, no password; the code is asked
   only on a new device or after sign-out). Server = easystudy/server (Cloudflare Worker + D1), API contract in server/README.md.
   It is ON only when the settings have "api" (e.g. "/api", js/coins.js API()). No api, or the server can't be reached = the local
   version exactly as before (js/welcome.js keeps everything on this device). Kept on this device:
     es.session = {token, id, ref}  (the signed-in parent; window.ACCOUNT.token for js/coins.js)
     es.device  = a random id for this device (a referral pays only for a new device)
     es.progAt.<kid> = when this device last sent that child's progress (the newest copy wins) */
const SY={};
const syDevice=()=>{ let d=wlGet('es.device',null); if(!d){ d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10); wlSet('es.device',d); } return d; };
const sySession=()=>wlGet('es.session',null);
async function syApi(){ try{ await ESET_P; }catch(e){} return API(); }
// one call; answer = {s: status, j: json} or null when the server can't be reached
async function syCall(path,body,method){ const base=await syApi(); if(!base) return null;
  const h={'Content-Type':'application/json'}, s=sySession(); if(s&&s.token) h.Authorization='Bearer '+s.token;
  try{ const r=await fetch(base+path,{method:method||(body?'POST':'GET'),headers:h,body:body?JSON.stringify(body):undefined}); let j={}; try{ j=await r.json(); }catch(e){}
    if(r.status===401&&s&&path.indexOf('/auth/')!==0){ syForget(); }   // the session ended (signed out elsewhere / blocked)
    return {s:r.status,j}; }catch(e){ return null; } }
function syForget(){ try{ localStorage.removeItem('es.session'); }catch(e){} if(window.ACCOUNT) delete ACCOUNT.token; }
const SYERR={'bad-email':'البريد الإلكتروني مش مكتوب صح','wait':'استنى دقيقة وبعدين اطلب كود جديد','too-many':'محاولات كتير. جرب تاني بكرة',
  'code-wrong':'الكود مش صح','code-expired':'الكود انتهى. اطلب كود جديد','blocked':'الحساب ده موقوف','mail-not-set':'إرسال الإيميل لسه مش متجهز','mail-failed':'الإيميل ما اتبعتش. جرب تاني'};

/* ---------- parent login (stage 1): a code to the email (server on) or the student stage opens below (server off / phone only / can't be reached) ---------- */
async function acctSubmit(a,err){
  WL.login=a; WL.pending=false;
  if(!(await syApi())||(!a.email&&!a.phone)){ WL.stage=2; return wlGo('main'); }   // no server yet: kept on this device
  // for now no confirmation (Ahmed 2026-11-15): a stored email OR mobile signs straight in to that account.
  // Ahmed 2026-11-20: an UNKNOWN email/mobile is NOT registered here: we only check it (nothing stored), the student stage opens, and the account
  // (parent + student) is created in one step when the student presses «هيا نبدأ» (syRegister, called from js/welcome.js).
  const ref=typeof refCode==='function'?refCode():null, who={email:a.email||'',phone:a.phone||''};
  const c=await syCall('/auth/login',{...who,check:1,device:syDevice()});
  const bad=r=>{ if(r&&r.j.error==='blocked'){ err(SYERR.blocked); return true; } if(r&&r.j.error==='too-many'){ err(SYERR['too-many']); return true; } return false; };
  if(!c||!c.j.ok){ if(bad(c)) return; WL.pending=true; WL.stage=2; return wlGo('main'); }   // offline / server trouble: go on locally, never show a server message
  if(c.j.blocked){ err(SYERR.blocked); return; }
  if(!c.j.exists){ WL.newAcct=true; WL.stage=2; return wlGo('main'); }   // new parent: nothing is saved yet
  const r=await syCall('/auth/login',{...who,curr:WL.pick||currPick()||{},ref,device:syDevice()});
  if(!r||!r.j.ok){ if(bad(r)) return; WL.pending=true; WL.stage=2; return wlGo('main'); }
  syTake(r.j.token,r.j.me); if(typeof codeAskSoon==='function') codeAskSoon();   // «عندك كود؟» after a sign-in (js/coins.js)
  if(r.j.me.kids.length&&!WL.adding&&!WL.after){ syRestore(r.j.me); return; }   // a registered parent: the children come back, straight into the app (child picker when more than one)
  syPushKids(); if(WL.after){ const go=WL.after; WL.after=null; go(); } else { WL.stage=2; wlGo('main'); }
}
// the end of a new parent's flow: create the account + first student in ONE call. Answer: true = created (session kept), false = failed (message shown by say)
async function syRegister(kd,say){
  const a=WL.login||{}, ref=typeof refCode==='function'?refCode():null;
  const r=await syCall('/auth/login',{email:a.email||'',phone:a.phone||'',register:1,kid:{id:kd.id,name:kd.name,grade:kd.grade,curr:kd.curr},curr:kd.curr,ref,device:syDevice(),src:typeof trkSrc==='function'?trkSrc():''});
  if(!r){ say('مفيش إنترنت دلوقتي. جرب تاني'); return false; }
  if(r.j.error==='exists'){ say('الإيميل أو الرقم ده مسجل قبل كده. ارجع واكتبه تاني عشان تدخل'); return false; }
  if(!r.j.ok){ say(SYERR[r.j.error]||'حصلت مشكلة وما اتسجلش الحساب. جرب تاني'); return false; }
  syTake(r.j.token,r.j.me); if(typeof trackSignup==='function') trackSignup(); if(typeof codeAskSoon==='function') codeAskSoon(); return true;
}
// the code step (drawn by wlDraw in js/welcome.js)
function syDrawCode(b){
  const a=SY.a||acct()||{};
  b.innerHTML=wlHead('كود التأكيد','Confirmation code')+`<form class="wl-form" novalidate>
    <p class="wl-note">بعتنا كود من ٦ أرقام على <b dir="ltr">${wlEsc(a.email)}</b>${SY.dev?` <small dir="ltr">(dev: ${SY.dev})</small>`:''}</p>
    <label><span>الكود <small>Code</small></span><input name="code" class="wl-code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>
    <p class="wl-err" hidden></p>
    <button class="pill wl-big wl-go green" type="submit"><span class="wl-ar">تأكيد</span><small>Confirm</small></button>
    <button class="pill cream wl-resend" type="button"><span class="wl-ar">ابعت كود تاني</span></button></form>`;
  const f=$('form',b), er=$('.wl-err',b), say=t=>{ er.textContent=t; er.hidden=false; };
  setTimeout(()=>f.code.focus(),60);
  $('.wl-resend',b).addEventListener('click',async()=>{ const r=await syCall('/auth/start',{email:a.email}); if(!r) return say('مفيش إنترنت دلوقتي');
    if(!r.j.ok) return say(SYERR[r.j.error]||'حصلت مشكلة'); SY.dev=r.j.devCode||''; say('اتبعت كود جديد'); });
  f.addEventListener('submit',async e=>{ e.preventDefault(); const code=f.code.value.trim();
    if(!/^[0-9٠-٩]{6}$/.test(code)) return wlBad(f,'code','اكتب الـ ٦ أرقام');
    const ref=typeof refCode==='function'?refCode():null;
    const r=await syCall('/auth/verify',{email:a.email,code,phone:a.phone,curr:WL.pick||currPick()||{},ref,device:syDevice()});
    if(!r) return say('مفيش إنترنت دلوقتي');
    if(!r.j.ok) return wlBad(f,r.j.error==='code-wrong'?'code':'',(SYERR[r.j.error]||'حصلت مشكلة')+(r.j.error==='code-wrong'&&r.j.left>=0?` (باقي ${r.j.left} محاولات)`:''));
    syTake(r.j.token,r.j.me);
    if(r.j.me.kids.length&&!WL.adding&&!WL.after){ syRestore(r.j.me); return; }   // a registered parent: their children come back, straight into the app (child picker when more than one)
    syPushKids(); if(WL.after){ const go=WL.after; WL.after=null; go(); } else { WL.stage=2; wlGo('main'); } });   // a new parent: the student stage opens
}
// keep the signed-in parent on this device
function syTake(token,me){ const old=acct()||{}; try{ localStorage.removeItem('es.ref'); }catch(e){}   // the link visit is used up by this sign-in / sign-up (no lasting tie)
  wlSet('es.session',{token,id:me.id,ref:me.ref});
  wlSet('es.account',{email:me.email,phone:me.phone||old.phone||'',created:me.created||old.created,id:me.id,ref:me.ref,notify:me.notify!==false});
  window.ACCOUNT={...acct(),id:me.id,token}; if(me.wallet&&typeof walletSave==='function') walletSave(me.wallet); }
// the server's children replace this device's: each child's progress goes to its own keys, the first child becomes the active one
function syRestore(me){
  const K=me.kids.map(k=>({id:k.id,name:k.name,grade:k.grade,curr:k.curr,created:k.created}));
  try{ me.kids.forEach(k=>{ const P={...(k.progress||{}),'es.unlocked':JSON.stringify(k.unlocked||[]),'es.freeused':JSON.stringify(k.freeused||[])};
    KID_KEYS.forEach(x=>{ if(P[x]!=null) localStorage.setItem(`es.kid.${k.id}.${x}`,P[x]); else localStorage.removeItem(`es.kid.${k.id}.${x}`); });
    wlSet('es.progAt.'+k.id,k.progressAt||0); });
    const f=K[0]; KID_KEYS.forEach(x=>{ const v=localStorage.getItem(`es.kid.${f.id}.${x}`); if(v==null) localStorage.removeItem(x); else localStorage.setItem(x,v); }); }catch(e){}
  wlSet('es.kids',K); wlSet('es.kid',K[0].id); currSave(K[0].curr); if(K.length>=1){ try{ sessionStorage.setItem('es.pick','1'); }catch(e){} } location.reload();
}
// send this device's children (name, grade, curriculum) to the server
function syPushKids(){ if(!sySession()) return; kids().forEach(k=>syCall('/kids/'+k.id,{name:k.name,grade:k.grade,curr:k.curr},'PUT')); }
// send the active child's progress (stars, map place, opened lessons, words); unlocks / free picks go through js/coins.js
function syPushProgress(){ const k=kidNow(); if(!k||!sySession()) return; if(typeof kidTerm==='function'&&kidTerm(k)==='t2') return;   // Term 2 progress stays on the device until the server keeps a progress set per term (it would overwrite the Term 1 progress there)
  const P={}, at=Date.now();   // (never put code after a // comment on the same line: that is what made sign-out stop in 2026-12-24)
  ['zoom-stars','zoom-opened','zoom-last','zoom-vocab'].forEach(x=>{ const v=localStorage.getItem(x); if(v!=null) P[x]=v; });
  const key=JSON.stringify(P); if(SY.lastProg===key) return; SY.lastProg=key;
  syCall('/kids/'+k.id+'/progress',{progress:P,at},'PUT').then(r=>{ if(r&&r.j.ok) wlSet('es.progAt.'+k.id,at); else SY.lastProg=null; }); }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') syPushProgress(); });
setInterval(syPushProgress,120e3);

/* ---------- on app open: refresh from the server (children, newer progress from another device) ---------- */
// NO REFRESH IN FRONT OF THE CHILD (2026-12-08, Ahmed): data taken from the server (progress played on another device, school permission) never reloads the page while it is on screen
// (it looked like the app jumped back to the home screen by itself). The page reloads only once the app is in the background, so the next look is already up to date.
function syReloadHidden(){ if(document.hidden){ location.reload(); return; } if(window._syRel) return; window._syRel=1; document.addEventListener('visibilitychange',()=>{ if(document.hidden) location.reload(); }); }
async function syBoot(){
  const s=sySession(); if(!s||!s.token) return;
  const r=await syCall('/me'); if(!r||!r.j.ok) return;
  const me=r.j.me, local=kids(), ids=new Set(me.kids.map(k=>k.id)); let changed=false, regrant=false;
  if(me.ref){ const a=acct()||{}; if(a.ref!==me.ref){ wlSet('es.account',{...a,ref:me.ref}); wlSet('es.session',{...(sySession()||{}),ref:me.ref}); } window.ACCOUNT={...(window.ACCOUNT||acct()||{}),ref:me.ref}; }   // the invite link needs the parent's code
  // the school permission the admin gave (or took back) for a student: kept in the child's curriculum pick (curr.grant)
  me.kids.forEach(sk=>{ const lk=local.find(x=>x.id===sk.id); if(!lk||!lk.curr||!lk.curr.school) return; const g=sk.curr&&sk.curr.grant?1:0; if((lk.curr.grant?1:0)!==g){ if(g) lk.curr.grant=1; else lk.curr.grant=0; changed=true; const c=kidNow(); if(c&&c.id===lk.id) regrant=true; } });
  local.filter(k=>!ids.has(k.id)).forEach(k=>syCall('/kids/'+k.id,{name:k.name,grade:k.grade,curr:k.curr},'PUT').then(r=>{ if(r&&r.j&&r.j.deleted&&typeof kidDeleted==='function') kidDeleted(k.id); }));   // made offline (a student deleted on another device is dropped here)
  me.kids.filter(k=>!local.some(x=>x.id===k.id)).forEach(k=>{ local.push({id:k.id,name:k.name,grade:k.grade,curr:k.curr,created:k.created}); changed=true;
    try{ Object.entries(k.progress||{}).forEach(([x,v])=>localStorage.setItem(`es.kid.${k.id}.${x}`,v)); }catch(e){} wlSet('es.progAt.'+k.id,k.progressAt||0); });
  if(changed){ wlSet('es.kids',local); kidPaint(); if(regrant){ const c=kidNow(); if(c){ currSave(c.curr); syReloadHidden(); return; } } }
  // the active child played on another device later than this one sent: take that copy
  const cur=kidNow(), sk=cur&&me.kids.find(k=>k.id===cur.id);
  if(sk&&sk.progressAt>(wlGet('es.progAt.'+cur.id,0)||0)&&Object.keys(sk.progress||{}).length){
    try{ Object.entries(sk.progress).forEach(([x,v])=>localStorage.setItem(x,v)); }catch(e){} wlSet('es.progAt.'+cur.id,sk.progressAt); syReloadHidden(); }
}
syBoot();

/* ---------- account page: sign out (no email confirmation any more, Ahmed 2026-11-16) ---------- */
async function syMenuButtons(p,close){
  const list=$('.arows',p); if(!list||$('.wl-acct',list)) return;
  const b=el('button','arow wl-acct',`<i>${ACH.out}</i><b>تسجيل الخروج</b><s></s>`);
  list.append(b);
  b.addEventListener('click',async()=>{ close(); if(!confirm('تسجيل الخروج من الجهاز ده؟')) return;
    try{ const s=sySession(); if(s){ try{ syPushProgress(); }catch(e){} await syCall('/auth/signout',{}); } }catch(e){}   // whatever fails above, the device still signs out below
    try{ syForget(); }catch(e){}
    ['es.account','es.kids','es.kid','es.session'].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); location.reload(); });
}

// a link opened while already signed in: tell the server (a fresh one-off pending referral for this parent), then forget it on this device
setTimeout(()=>{ const c=typeof refCode==='function'?refCode():null; if(c&&sySession()) syCall('/ref',{code:c},'POST').then(r=>{ if(r&&r.j&&r.j.ok) try{ localStorage.removeItem('es.ref'); }catch(e){} }); },1800);
;
/* ===== js/subs.js ===== */
/* TERM SUBSCRIPTIONS (Ahmed 2026-11-11, spec: docs/subscriptions-spec.md). Per CHILD, per TERM, all subjects; price per school year + term from the
   dashboard (settings.subs.prices["p1:t1"] = {price, discOn, disc}); manual InstaPay: the parent pays on the InstaPay link, uploads a compressed
   receipt picture + the reference number. The upload opens THAT child's term for 24 hours ONCE (per child per term); the admin then confirms
   (open until 31 Aug) or rejects (closed at once). Everything ends on 31 Aug. No device data is stored anywhere.
   Records live in es.subs = {childId:{"p1:t1":{st,at,trial,until,price,ref,seen}}}: st = pending | active | rejected | closed; trial = ms the 24 h run to.
   With the server (settings "api") the server is the truth: GET /subs fills es.subs, POST /subs sends the receipt (server/src/index.js subs). */
const SUBT_ALL=[['t1','الترم الأول'],['t2','الترم التاني'],['t1m','اشتراك شهري'],['t2m','اشتراك شهري']], SUBT=SUBT_ALL.filter(x=>x[0]==='t1'||x[0]==='t1m');   /* 't1m' = the MONTHLY plan of term 1 (Ahmed 2026-12-08): own price in the dashboard (prices['p1:t1m']), opens 30 days, never past 31 Aug */
const subIsMonth=t=>/m$/.test(String(t||''));   // الترم التاني مخفي لحد ما يتبني (ضيف 't2' في الفلتر يرجع)
const subKey=(k,t)=>(k&&k.grade||'p1')+':'+t;
const subTermNow=()=>/2/.test((typeof COURSE!=='undefined'&&COURSE&&COURSE.term)||'')?'t2':'t1';   // (COURSE is a top-level let: it is not on window, so the old window.COURSE test was always Term 1)   // the term this app's lessons belong to
const subAll=()=>cGet('es.subs',{});
const subRec=(kid,t)=>{ const k=typeof kid==='string'?kids().find(x=>x.id===kid):kid; return k?((subAll()[k.id]||{})[subKey(k,t)]||null):null; };
function subSave(kidId,key,rec){ const A=subAll(); A[kidId]=A[kidId]||{}; if(rec) A[kidId][key]=rec; else delete A[kidId][key]; cSet('es.subs',A); }
// 31 August: the next one after t (school year end; the "ends" date of every purchase)
function subEnd(t,mo){ if(mo){ const n=t||Date.now(); return Math.min(n+30*864e5,subEnd(n)); } const d=new Date(t||Date.now()), y=d.getFullYear(), e=new Date(y,7,31,23,59,59); return (d>e?new Date(y+1,7,31,23,59,59):e).getTime(); }
// is this child's term open right now (paid + confirmed, or inside the one-time 24 h after the receipt)
function subOpen(){ const k=kidNow(); if(!k) return false; const t=Date.now(), ok=r=>!!r&&t<(r.until||0)&&(r.st==='active'||(r.st==='pending'&&t<(r.trial||0)));
  return ok(subRec(k,subTermNow()))||ok(subRec(k,subTermNow()+'m')); }
function subPrice(grade,t){ const p=((ESET.subs||{}).prices||{})[grade+':'+t]||{}, fin=p.discOn&&+p.disc>0?+p.disc:(+p.price||0); return {price:+p.price||0,fin,disc:!!(p.discOn&&+p.disc>0)}; }
const subDateL=t=>{ try{ return new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return ''; } };   // Latin digits (the parent popups)
const subDayMonth=t=>{ try{ return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long'}); }catch(e){ return ''; } };   // «٣١ أغسطس»
const subDate=t=>{ try{ return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return ''; } };
// the end of a term: expired records are removed and that child's opened lessons + progress start again (Ahmed: everything ends 31 Aug, progress not kept)
const SUB_PROG=['zoom-stars','zoom-opened','zoom-last','zoom-vocab','es.unlocked','es.freeused'];
function subExpire(){ const A=subAll(), now=Date.now(); let ch=false, cur=kidNow(), reload=false;
  Object.keys(A).forEach(id=>Object.keys(A[id]).forEach(key=>{ const r=A[id][key]; if(r.until&&now>=r.until){ delete A[id][key]; ch=true; if(/:t\dm$/.test(key)) return;   // a monthly plan ending only closes the lessons again (progress kept)
    try{ SUB_PROG.forEach(x=>{ if(cur&&cur.id===id){ localStorage.removeItem(x); reload=true; } localStorage.removeItem(`es.kid.${id}.${x}`); }); }catch(e){} } }));
  if(ch){ cSet('es.subs',A); if(reload) setTimeout(()=>location.reload(),50); } }
// credit / promo unlocks end on 31 Aug as well (Ahmed): a 'credit' record {st:'credit',until} per child marks the season of the opened lessons; subExpire wipes it with the rest
function subSeason(kidId){ const k=kidId?kids().find(x=>x.id===kidId):kidNow(); if(!k) return; const A=subAll(); A[k.id]=A[k.id]||{}; const r=A[k.id].credit;
  if(!r||!r.until||Date.now()>=r.until){ A[k.id].credit={st:'credit',at:Date.now(),until:subEnd(Date.now()),seen:true}; cSet('es.subs',A); } }
function subLegacy(){ try{ kids().forEach(k=>{ const cur=kidNow(), v=cur&&cur.id===k.id?localStorage.getItem('es.unlocked'):localStorage.getItem(`es.kid.${k.id}.es.unlocked`);
  let n=[]; try{ n=JSON.parse(v||'[]'); }catch(e){} if(n.length) subSeason(k.id); }); }catch(e){} }
subExpire(); subLegacy();

/* ---------- the server copy: GET /subs; a change to active / rejected / closed shows ONE message (and the account row shows a dot until then) ---------- */
async function subSync(){ const s=typeof sySession==='function'&&sySession(); if(!s||!s.token||!API()) return;
  const r=await syCall('/subs'); if(!r||!r.j.ok) return; const A={}, old=subAll(), mine=new Set(kids().map(k=>k.id));
  r.j.subs.forEach(x=>{ if(!mine.has(x.child)) return; const o=((old[x.child]||{})[x.term])||{};
    (A[x.child]=A[x.child]||{})[x.term]={st:x.st,at:x.at,trial:x.trial,until:x.until,price:x.price,ref:x.ref,note:x.note||'',by:x.by||'',dec:x.dec||0,seen:o.st===x.st?o.seen:(x.st==='pending')}; });
  Object.keys(old).forEach(id=>{ if(!mine.has(id)) A[id]=old[id]; else Object.keys(old[id]).forEach(key=>{ if(old[id][key].st==='credit') (A[id]=A[id]||{})[key]=old[id][key]; else if(!(A[id]||{})[key]&&old[id][key].st==='pending'&&!r.j.subs.length) (A[id]=A[id]||{})[key]=old[id][key]; }); });
  cSet('es.subs',A); const o=$('#acctPage'); if(o&&!o.hidden) subDot(o); const sp=$('#subsPage'); if(sp&&!sp.hidden) subsOpen(); const np=$('#notifPage'); if(np&&!np.hidden) notifsOpen(); if(typeof puBadge==='function') puBadge(); nfSync(); }
function subNews(){ const out=typeof refNotices==='function'?refNotices().filter(x=>!x.r.seen):[]; if(typeof pmNotices==='function') out.push(...pmNotices().filter(x=>!x.r.seen)); const A=subAll(); kids().forEach(k=>Object.entries(A[k.id]||{}).forEach(([key,r])=>{ if(!r.seen&&(r.st==='active'||r.st==='rejected'||r.st==='closed')) out.push({k,key,r}); })); return out; }
function subDot(o){ const b=$('.ac-news em',o); const n=subNews().length; if(b) b.textContent=n?num(n)+' جديد':''; }
setTimeout(subSync,1500); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) subSync(); });

/* ---------- the receipt picture: made small in the browser (about 100 KB) before it is sent ---------- */
function subShrink(file){ return new Promise((ok,no)=>{ const im=new Image(), u=URL.createObjectURL(file);
  im.onload=()=>{ URL.revokeObjectURL(u); let w=im.naturalWidth, h=im.naturalHeight, side=1100, out='';
    for(let round=0;round<4;round++){ const f=Math.min(1,side/Math.max(w,h)), c=document.createElement('canvas'); c.width=Math.round(w*f); c.height=Math.round(h*f);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      for(const q of [.72,.6,.48,.36]){ out=c.toDataURL('image/jpeg',q); if(out.length<=137000) return ok(out); }
      side=Math.round(side*.75); }
    ok(out); };
  im.onerror=()=>{ URL.revokeObjectURL(u); no(new Error('img')); }; im.src=u; }); }

/* ---------- screens (the account page row "اشتراكاتي") ---------- */
const subIsOn=()=>!!((ESET.subs||{}).on);
function subStat(r,t){ const now=Date.now(); if(!r) return {c:'none',t:'مفيش اشتراك'};
  if(r.until&&now>=r.until) return {c:'none',t:'مفيش اشتراك'};
  if(r.st==='active') return {c:'on',t:'مفعّل حتى '+subDayMonth(r.until),why:r.by==='promo'?'برومو كود':'مدفوع'};
  if(r.st==='pending') return {c:'wait',t:now<(r.trial||0)?'مفتوح ٢٤ ساعة لحد ما نتأكد من الدفع':'بنراجع الإيصال'};
  if(r.st==='rejected') return {c:'bad',t:'الدفع ما اتأكدش'};
  return {c:'none',t:'اتقفل'}; }
/* the subscriptions PAGE (Ahmed 2026-11-16): a page in the account area (same look as the profile page), two tabs: الاشتراكات = a table per child, one row per term with a strong
   state (active until / not subscribed / waiting / rejected) and the button to subscribe; الإشعارات = what happened to each receipt (confirmed, rejected + the admin's reason, closed).
   The notices are read from the same subscription records (server GET /subs: st, note, dec = the day the admin decided), so there is one data shape and nothing else to keep in step. */
const SUB_TAB={kid:null};
function subsPage(){ parentGate(()=>subsOpen()); }
// any subscription this account ever had (credit-unlock seasons are not subscriptions)
function subHasAny(){ const A=subAll(); return kids().some(k=>Object.values(A[k.id]||{}).some(r=>r&&r.st&&r.st!=='credit')); }
// the page shows only what exists: active subscriptions (and a receipt still being reviewed) of the student whose tab is open; buying starts from the "عمل اشتراك" button
const subLive=r=>!!r&&(!r.until||Date.now()<r.until)&&(r.st==='active'||r.st==='pending');
function subTermsFor(k){ return SUBT.filter(([t])=>!subLive(subRec(k,t))&&subPrice(k.grade||'p1',t).fin>0); }
function subNew(){ const on=subIsOn(), K=kids(); if(!on||!K.length) return;
  let kid=K.length===1?K[0].id:SUB_TAB.kid;
  const draw=p=>{ const k=K.find(x=>x.id===kid), T=k?subTermsFor(k):[];
    p.innerHTML=`<h2 class="outline">عمل اشتراك</h2><div class="subscroll">${K.length>1?`<p class="msg-text">اختار الطالب</p><div class="sp-pick">${K.map(x=>`<button class="pill ${x.id===kid?'green':'cream'} sp-pk" data-k="${x.id}">${wlEsc(x.name)}</button>`).join('')}</div>`:''}
      ${k?(T.length?`<p class="msg-text">اختار الترم</p><div class="sp-pick">${T.map(([t,tn])=>`<button class="pill yellow sp-pt" data-t="${t}">${tn}<small>${num(subPrice(k.grade||'p1',t).fin)} جنيه</small></button>`).join('')}</div>`:'<p class="msg-text">مفيش ترمات متاحة للاشتراك دلوقتي.</p>'):''}
      <button class="pill cream sp-pc">إلغاء</button></div>`;
    $$('.sp-pk',p).forEach(b=>b.addEventListener('click',()=>{ kid=b.dataset.k; draw(p); }));
    $$('.sp-pt',p).forEach(b=>b.addEventListener('click',()=>{ coinClose(); subBuy(kid,b.dataset.t); }));
    $('.sp-pc',p).addEventListener('click',coinClose); };
  coinPopPro('<div class="sp-pop"></div>',p=>draw($('.sp-pop',p))); }
function subsOpen(tab){ if(tab) SUB_TAB.kid=tab; const on=subIsOn();
  let o=$('#subsPage'); if(!o){ o=el('div','acctpage',''); o.id='subsPage'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Subscriptions'); document.body.append(o); }
  const K=kids(), cur=kidNow(); if(!K.find(x=>x.id===SUB_TAB.kid)) SUB_TAB.kid=(cur&&cur.id)||(K[0]&&K[0].id);
  const k=K.find(x=>x.id===SUB_TAB.kid);
  const rows=k?SUBT.map(([t,tn])=>({t,tn,r:subRec(k,t)})).filter(x=>subLive(x.r)):[];
  const tabs=K.length>1?`<div class="sp-tabs" role="tablist">${K.map(x=>`<button class="sp-tab-b${x.id===SUB_TAB.kid?' on':''}" data-tab="${x.id}" role="tab">${wlEsc(x.name)}</button>`).join('')}</div>`:'';
  const body=(on?`<button class="pill green sp-new">عمل اشتراك</button>`:'<p class="sp-soon">الاشتراكات غير مفعلة حاليا</p>')+tabs+
    `<section class="ac-card sp-kid">${K.length>1?'':`<h3>${k?wlEsc(k.name):''}</h3>`}${rows.length?`<div class="sp-tbl" role="table">${rows.map(({t,tn,r})=>{ const s=subStat(r,t), ic=s.c==='on'?'✓':'…';
      return `<div class="sp-r ${s.c}" role="row"><b>${tn}</b><span class="sp-s"><i class="sp-ic">${ic}</i>${s.t}${s.why?`<em class="sp-by">${s.why}</em>`:''}</span></div>`; }).join('')}</div>`:`<p class="sp-empty">مفيش اشتراكات مفعّلة${k?' لـ '+wlEsc(k.name):''}.</p>`}</section>`;
  o.innerHTML=`<div class="ac-top"><button class="rb ac-back sp-back" aria-label="Back">${ICON.back}</button><h2>اشتراكاتي</h2></div><div class="ac-in">${body}</div>`;
  $('.sp-back',o).addEventListener('click',()=>o.hidden=true);
  $$('.sp-tab-b',o).forEach(b=>b.addEventListener('click',()=>subsOpen(b.dataset.tab)));
  const nb=$('.sp-new',o); if(nb) nb.addEventListener('click',subNew);
  o.hidden=false; }
/* ---------- the NOTIFICATIONS page (Ahmed 2026-11-17): its own row in the account page ("الإشعارات") and the bell on the home page (with the unread count) both open it.
   Inside: the on / off switch of the device notifications (js/push.js; before the first permission it is one button that asks), a filter all / unread only, "mark all as read",
   and the list = what happened to each receipt (confirmed, rejected + the admin's reason, closed; read from the subscription records). A notice is unread until it is tapped or "mark all" is pressed; nothing ever pops up by itself. ---------- */
const NF={f:'all'};
const notifUnread=n=>!n.r.seen&&(n.r.st==='msg'||n.r.st==='ref'||n.r.st==='active'||n.r.st==='rejected'||n.r.st==='closed');
function subNotices(){ const out=[]; const A=subAll(); kids().forEach(k=>Object.entries(A[k.id]||{}).forEach(([key,r])=>{ if(r.st==='credit'||!r.st) return; out.push({k,key,r,t:r.dec||r.at||0}); })); if(typeof refNotices==='function') out.push(...refNotices()); if(typeof pmNotices==='function') out.push(...pmNotices()); return out.sort((a,b)=>b.t-a.t); }
/* READ MARKS ON THE SERVER (Ahmed 2026-12-18): which notices were read is saved per ACCOUNT (D1 table notice_seen: GET / POST /notices/seen, keys = «<student id or ref or push>|<notice key>», the same key as data-nk),
   so deleting the app, signing out and in, or a new phone does not make everything unread again. The device copy (r.seen, es.refSeen, es.pushSeen) stays as before and works offline;
   nfSync() (after every subscriptions sync and when the page opens) pulls the account's marks down and pushes up what this device had read already. Easy Words shares this file: its Worker keeps its own marks. */
const nfKey=n=>n.k.id+'|'+n.key;
let NF_BUSY=false;
function nfPost(keys){ const ks=(keys||[]).filter(Boolean).slice(0,200); if(ks.length&&API()&&typeof sySession==='function'&&sySession()) syCall('/notices/seen',{keys:ks}); }
async function nfSync(){ if(NF_BUSY||!API()||typeof sySession!=='function'||!sySession()) return; NF_BUSY=true;
  try{ const r=await syCall('/notices/seen'); if(!r||!r.j||!r.j.ok) return; const srv=new Set(r.j.keys||[]), all=subNotices();
    const down=all.filter(n=>!n.r.seen&&srv.has(nfKey(n))).map(nfKey), up=all.filter(n=>n.r.seen&&!srv.has(nfKey(n))).map(nfKey);
    if(down.length) notifMark(down,true); if(up.length) nfPost(up); }
  finally{ NF_BUSY=false; } }
function notifRefresh(){ if(typeof puBadge==='function') puBadge(); const ap=$('#acctPage'); if(ap&&!ap.hidden) subDot(ap); }
function notifMark(keys,quiet){ if(!quiet) nfPost(keys||subNotices().filter(notifUnread).map(nfKey)); const A=subAll(); let ch=false; Object.entries(A).forEach(([kid,m])=>Object.entries(m).forEach(([key,r])=>{ if(r&&!r.seen&&(!keys||keys.includes(kid+'|'+key))){ r.seen=true; ch=true; } })); if(ch) cSet('es.subs',A); if(typeof refMark==='function') refMark(keys); if(typeof pmMark==='function') pmMark(keys); notifRefresh(); if(!quiet||($('#notifPage')&&!$('#notifPage').hidden)) notifsOpen(); }
function notifsPage(){ notifsOpen(); }
/* Diagnostic tools are never shown to users (RULES.md «no test tools for users»): hidden flag, set only by the admin in the browser console: localStorage.setItem('es.debug','1') */
function nfDebug(){ try{ return localStorage.getItem('es.debug')==='1'; }catch(e){ return false; } }
function notifPushRow(o){ const box=$('.nf-push',o); if(!box) return;
  if(typeof puCan!=='function'||!puCan()){ box.hidden=true; return; }
  const perm=typeof Notification!=='undefined'?Notification.permission:'default', on=!!PUSH.sub&&perm==='granted', first=!PUSH.sub&&perm==='default';
  box.hidden=false;
  box.innerHTML=first?`<span class="nf-ask-t">خلّي الإشعارات توصلك على الجهاز حتى لو التطبيق مقفول</span><button class="pill green nf-ask" type="button">فعّل الإشعارات</button>`
    :`<label class="pf-sw"><input type="checkbox" class="nf-sw"${on?' checked':''}><i></i><span>تفعيل/إيقاف الإشعارات</span></label>${on&&nfDebug()?'<button class="pill yellow nf-test" type="button">جرّب إشعار على الجهاز ده</button><p class="nf-testout" hidden style="white-space:pre-line;font-size:13px;line-height:1.8;margin:8px 0 0"></p>':''}`;
  { const tb=$('.nf-test',box); if(tb) tb.addEventListener('click',async()=>{ const out=$('.nf-testout',box); tb.disabled=true; out.hidden=false; out.textContent='بنفحص…'; await puSelfTest(x=>{ out.textContent=x; }); tb.disabled=false; }); }
  const go=async()=>{ await puToggle(); notifPushRow(o); };
  const a=$('.nf-ask',box), w=$('.nf-sw',box); if(a) a.addEventListener('click',go); if(w) w.addEventListener('click',e=>{ e.preventDefault(); go(); }); }
function notifsOpen(){ const on=subIsOn();
  let o=$('#notifPage'); if(!o){ o=el('div','acctpage',''); o.id='notifPage'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Notifications'); document.body.append(o); }
  const all=subNotices(), nu=all.filter(notifUnread).length, L=NF.f==='unread'?all.filter(notifUnread):all;
  const tabs=`<div class="nf-seg" role="tablist"><button class="nf-sb${NF.f==='all'?' on':''}" data-f="all" role="tab">الكل</button><button class="nf-sb${NF.f==='unread'?' on':''}" data-f="unread" role="tab">غير المقروء${nu?`<i class="sp-dot">${num(nu)}</i>`:''}</button></div>`;
  const list=L.length?`<div class="sp-news">${L.map(n=>{ if(n.r.st==='msg') return `<article class="ac-card sp-n active${notifUnread(n)?' unread':''}" data-nk="${n.k.id}|${n.key}"><div class="sp-nh"><b>${wlEsc(n.r.title)}</b><small>${n.t?subDate(n.t):''}</small></div><p>${wlEsc(n.r.body).replace(/\n/g,'<br>')}</p>${n.r.img?`<img class="sp-nimg" src="${wlEsc(n.r.img)}" alt="" loading="lazy">`:''}</article>`; if(n.r.st==='ref') return `<article class="ac-card sp-n active${notifUnread(n)?' unread':''}" data-nk="${n.k.id}|${n.key}"><div class="sp-nh"><b>دعوة صديق</b><small>${n.t?subDate(n.t):''}</small></div><p>${n.r.sub?'تم اشتراك':'تم تسجيل'} <b>${wlEsc(n.r.who||'صديق')}</b> ${n.r.sub?'':'كحساب جديد '}عن طريق لينك الدعوة بتاعك وخدت <b>${num(n.r.n)}</b> كريدت.</p></article>`; const t=n.key.split(':')[1], tn=(SUBT_ALL.find(x=>x[0]===t)||[])[1]||'', st=n.r.st, expired=n.r.until&&Date.now()>=n.r.until;
      const kind=expired||st==='closed'?'closed':st, ttl={active:'تم تفعيل الاشتراك',rejected:'الاشتراك ما اتفعلش',closed:'الاشتراك اتقفل',pending:'وصلنا الإيصال'}[kind]||'';
      const txt={active:`اشتراك <b>${wlEsc(n.k.name)}</b> في ${tn} مفعّل ومفتوح لحد ${subDate(n.r.until)}.`,
        rejected:`مقدرناش نتأكد من الدفع لاشتراك <b>${wlEsc(n.k.name)}</b> في ${tn}، فالدروس اتقفلت.`,
        closed:`اشتراك <b>${wlEsc(n.k.name)}</b> في ${tn} اتقفل.`,
        pending:`إيصال اشتراك <b>${wlEsc(n.k.name)}</b> في ${tn} وصلنا وبنراجعه.`}[kind]||'';
      return `<article class="ac-card sp-n ${kind}${notifUnread(n)?' unread':''}" data-nk="${n.k.id}|${n.key}"><div class="sp-nh"><b>${ttl}</b><small>${n.t?subDate(n.t):''}</small></div><p>${txt}</p>${kind==='rejected'?(n.r.note?`<p class="sp-why"><span>تم رفض الإيصال لعدم صلاحيته</span>${wlEsc(n.r.note).replace(/\n/g,'<br>')}</p>`:`<p class="sp-why"><span>تم رفض الإيصال لعدم صلاحيته</span></p>`):''}${kind==='pending'&&Date.now()-(n.r.at||0)>=864e5?`<p class="sp-why"><span>لم يتم التأكد من الإيصال</span></p>`:''}${kind==='rejected'&&on?`<button class="pill green sp-buy" data-k="${n.k.id}" data-t="${t}">ابعت الإيصال تاني</button>`:''}</article>`; }).join('')}</div>`
    :`<section class="ac-card"><p class="sp-empty">${NF.f==='unread'?'مفيش إشعارات غير مقروءة.':'مفيش إشعارات لسه.'}</p></section>`;
  o.innerHTML=`<div class="ac-top"><button class="rb ac-back nf-back" aria-label="Back">${ICON.back}</button><h2>الإشعارات</h2></div><div class="ac-in"><section class="ac-card nf-push" hidden></section>${tabs}${nu?'<button class="pill yellow nf-all" type="button">تعليم الكل كمقروء</button>':''}${list}</div>`;
  $('.nf-back',o).addEventListener('click',()=>{ o.hidden=true; notifRefresh(); });
  $$('.nf-sb',o).forEach(b=>b.addEventListener('click',()=>{ NF.f=b.dataset.f; notifsOpen(); }));
  const ba=$('.nf-all',o); if(ba) ba.addEventListener('click',()=>notifMark());
  $$('.sp-n.unread',o).forEach(a=>a.addEventListener('click',e=>{ if(e.target.closest('.sp-buy')) return; notifMark([a.dataset.nk]); }));
  $$('.sp-buy',o).forEach(b=>b.addEventListener('click',()=>subBuy(b.dataset.k,b.dataset.t)));
  notifPushRow(o); o.hidden=false; if(typeof pmFetch==='function'&&!o.dataset.pm){ o.dataset.pm='1'; pmFetch().then(()=>{ o.dataset.pm=''; if(!o.hidden&&JSON.stringify(pmAll())!==o.dataset.pmj){ o.dataset.pmj=JSON.stringify(pmAll()); notifsOpen(); } }); } }
function subBuy(kidId,t,back,done){ const k=kids().find(x=>x.id===kidId); if(!k) return; const key=subKey(k,t), r=subRec(k,t), pr=subPrice(k.grade||'p1',t), S=ESET.subs||{}, tn=(SUBT_ALL.find(x=>x[0]===t)||[])[1], mo=subIsMonth(t);
  const live=r&&(!r.until||Date.now()<r.until)&&(r.st==='active'||r.st==='pending');
  if(live&&r.st==='active'||live&&r.st==='pending'&&Date.now()>=(r.trial||0)){   // paid, or the receipt is waiting for the admin: only the state
    const s=subStat(r,t); return coinPopPro(`<h2 class="outline">${wlEsc(k.name)} · ${tn}</h2><p class="msg-text">${s.t}</p><button class="pill green" data-ok>تمام</button>`,p=>$('[data-ok]',p).addEventListener('click',()=>{ coinClose(); if(done) done(); else subsOpen(); })); }
  let disc=null;   // a percent promo code typed on this page: {pct, code}
  const link=S.link||'', who=S.name||'', pro=ESET.promoOn!==false&&((ESET.promos&&ESET.promos.length)||API());
  const shareTxt=`رابط الدفع لاشتراك ${k.name} في ${tn}:`;
  coinPopPro(`<h2 class="outline">${CT('اشتراك','Subscription')} ${wlEsc(k.name)} · ${tn}</h2>
    <div class="subscroll"><p class="subprice" data-sp>${pr.disc?`<s>${EN(pr.price)}</s> `:''}<b>${EN(pr.fin)}</b> جنيه</p>
    <p class="subsub">${mo?'كل المواد · 30 يوم':'كل المواد · لحد '+subDateL(subEnd())}</p>
    <ol class="substeps"><li><span class="subst-n">1</span><div><span><b>ادفع على إنستا باي</b>${who?` لحساب <b>${wlEsc(who)}</b>`:''}</span>
        ${link?`<a class="pill subpay" href="${wlEsc(link)}" target="_blank" rel="noopener">افتح إنستا باي</a>`:''}
        ${link?`<div class="subshare"><small>هتدفع من جهاز تاني؟ ابعت رابط الدفع:</small><div class="shrow">${SHAPPS.map(a=>`<button type="button" class="shmini" data-pay="${a[0]}" style="--shc:${a[3]}" aria-label="${a[1]}" title="${a[1]}"><i>${a[4]}</i></button>`).join('')}</div></div>`:''}</div></li>
      <li><span class="subst-n">2</span><div><b>اكتب رقم العملية وارفع صورة الإيصال</b>
    <form class="subf" autocomplete="off" novalidate>
      <label><span>رقم العملية</span><input name="ref" dir="ltr" inputmode="text" maxlength="40" required></label>
      <label class="subfile"><span>صورة الإيصال</span><input type="file" name="img" accept="image/*" required></label>
      <p class="subimg" hidden></p><p class="wl-err" hidden></p>
      <button class="pill green wl-big" type="submit"><span class="wl-ar">ابعت الإيصال</span></button></form></div></li></ol>
    <p class="subnote">بعد ما تبعت الإيصال الدروس بتتفتح 24 ساعة لحد ما نتأكد من الدفع.<br>${mo?'الاشتراك الشهري 30 يوم من تاريخ التفعيل، وبعدها الدروس بتتقفل.':'الاشتراك لحد '+subDateL(subEnd())+'، وبعدها الدروس بتتقفل والتقدم بيبدأ من الأول.'}<br>مفيش استرجاع للفلوس.</p>${pro?promoLine():''}
    <button type="button" class="pill cream subback">${back?'رجوع':'إلغاء'}</button></div>`,
    p=>{ $$('[data-pay]',p).forEach(b=>b.addEventListener('click',()=>shareGo(b.dataset.pay,shareTxt,link)));
      $('.subback',p).addEventListener('click',()=>{ coinClose(); if(back) back(); });
      const fin=()=>disc?Math.max(1,Math.round(pr.fin*(100-disc.pct)/100)):pr.fin;
      promoWire(p,()=>{ subsOpen(); },{pct:(n,code)=>{ disc={pct:n,code};
        $('[data-sp]',p).innerHTML=`<s>${EN(pr.fin)}</s> <b>${EN(fin())}</b> جنيه<small class="subpct">خصم ${EN(n)}%</small>`;
        let ok2=$('.subok',p); if(!ok2){ ok2=el('p','msg-text subok'); $('[data-sp]',p).after(ok2); } ok2.innerHTML=n>=100?'تم تفعيل الخصم، الاشتراك ببلاش':`تم تفعيل الخصم، ادفع <b>${EN(fin())}</b> جنيه`;
        const b=$('[data-promo]',p), pf=$('.cpromof',p); if(b) b.hidden=true; if(pf) pf.hidden=true; p.classList.remove('promo-on');
        if(n>=100){   // free: no payment steps, one button opens the term
          const ol=$('.substeps',p), nt=$('.subnote',p); if(ol) ol.hidden=true; if(nt) nt.hidden=true;
          $('[data-sp]',p).innerHTML=`<s>${EN(pr.fin)}</s> <b>${EN(0)}</b> جنيه<small class="subpct">خصم 100%</small>`;
          const fb=el('button','pill green wl-big','فعّل الاشتراك'); fb.type='button'; (ol||$('.subscroll',p)).before(fb);
          fb.addEventListener('click',async()=>{ fb.disabled=true; const t0=Date.now(); let rec;
            if(API()&&typeof sySession==='function'&&sySession()){ const x=await syCall('/subs',{child:k.id,term:key,promo:code});
              if(!x){ fb.disabled=false; return; }
              if(!x.j.ok){ fb.disabled=false; const m=el('p','wl-err',{'already':'الاشتراك ده شغال','bad':'الكود ده مش صحيح','old':'الكود ده انتهى','used':'الكود ده اتستخدم قبل كده','full':'الكود ده خلص عدد مرات استخدامه'}[x.j.error]||'حصلت مشكلة. جرب تاني'); fb.after(m); return; }
              rec={st:'active',at:x.j.at,trial:0,until:x.j.until,price:0,ref:'code:'+code,seen:true,by:'promo'}; }
            else { rec={st:'active',at:t0,trial:0,until:subEnd(t0,mo),price:0,ref:'code:'+code,seen:true,by:'promo',local:true}; promoSpend(code); }
            subSave(k.id,key,rec); coinClose(); if(typeof chime==='function') chime(3);
            coinPopPro(`<h2 class="outline">تم التفعيل!</h2><p class="msg-text">تم تفعيل الاشتراك لـ <b>${wlEsc(k.name)}</b> حتى <b>${subDateL(rec.until)}</b></p><button class="pill green" data-ok>تمام</button>`,
              p2=>$('[data-ok]',p2).addEventListener('click',()=>{ coinClose(); if(typeof drawSubjects==='function'&&!$('#subjects').hidden) drawSubjects(); const sp=$('#subsPage'); if(sp&&!sp.hidden) subsOpen(); if(done) done(); })); }); } }});
      const f=$('.subf',p), er=$('.wl-err',p), im=$('.subimg',p); let pic='';
      const say=m=>{ er.textContent=m; er.hidden=false; };
      f.img.addEventListener('change',async()=>{ pic=''; im.hidden=true; const file=f.img.files[0]; if(!file) return;
        try{ pic=await subShrink(file); im.textContent='الصورة جاهزة ('+num(Math.round(pic.length*.75/1024))+' ك.ب)'; im.hidden=false; er.hidden=true; }catch(e){ say('الصورة دي مش بتفتح. جرب صورة تانية'); } });
      f.addEventListener('submit',async e=>{ e.preventDefault(); const ref=f.ref.value.trim();
        if(!ref) return wlBad(f,'ref','اكتب رقم العملية'); if(!pic) return wlBad(f,'img','ارفع صورة الإيصال');
        const go=$('button[type=submit]',f); go.disabled=true; const t0=Date.now();
        let rec; const has=subRec(k,t);
        if(API()&&typeof sySession==='function'&&sySession()){ const x=await syCall('/subs',{child:k.id,term:key,ref,receipt:pic,src:typeof trkSrc==='function'?trkSrc():'',...(disc?{promo:disc.code}:{})});
          if(!x){ go.disabled=false; return say('مفيش إنترنت دلوقتي'); }
          if(!x.j.ok){ go.disabled=false; return say({'already':'الاشتراك ده شغال','pending':'الإيصال متبعت وبنراجعه','no-price':'السعر لسه متحددش','big':'الصورة كبيرة','bad-receipt':'الصورة مش مظبوطة','off':'الاشتراك لسه مش شغال','bad':'الكود ده مش صحيح','old':'الكود ده انتهى','used':'الكود ده اتستخدم قبل كده','full':'الكود ده خلص عدد مرات استخدامه'}[x.j.error]||'حصلت مشكلة. جرب تاني'); }
          rec={st:'pending',at:x.j.at,trial:x.j.trial,until:x.j.until,price:fin(),ref,seen:true}; }
        else rec={st:'pending',at:t0,trial:has&&has.trialUsed?0:t0+864e5,until:subEnd(t0,mo),price:fin(),ref,seen:true,trialUsed:true,local:true}; if(disc) promoSpend(disc.code);   // no server: kept on this device (admin cannot see it)
        subSave(k.id,key,rec); if(typeof trackReceipt==='function') trackReceipt(rec.price); coinClose(); if(typeof chime==='function') chime(3);
        coinPopPro(`<h2 class="outline">وصلنا الإيصال</h2><p class="msg-text">الدروس اتفتحت لـ <b>${wlEsc(k.name)}</b> لمدة 24 ساعة لحد ما نتأكد من الإيصال.</p><button class="pill green" data-ok>تمام</button>`,
          p2=>$('[data-ok]',p2).addEventListener('click',()=>{ coinClose(); if(typeof drawSubjects==='function'&&!$('#subjects').hidden) drawSubjects(); const sp=$('#subsPage'); if(sp&&!sp.hidden) subsOpen(); if(done) done(); })); }); }); }
;
/* ===== js/terms.js ===== */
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
  termDlg('الترم التاني متاح!','تحب تنتقل للترم التاني دلوقتي؟ تقدر ترجع للترم الأول في أي وقت من تحت اللوجو.',[{label:'انتقل للترم التاني',on:1,go:()=>{ mark(); termSwitch('t2'); }},{label:'أكمل الترم الأول',go:mark}]); }catch(e){} }
;
/* ===== js/install.js ===== */
/* INSTALL-APP BUTTON (Ahmed 2026-11-20): in a normal phone browser a floating button "نزّل التطبيق على جهازك" opens a popup with the steps to put the app
   on the home screen, chosen by the phone/browser. Never shown when the app is already opened from the home screen (installed / standalone).
   Same file in both apps (EasyStudy orange, Easy Words blue via --pa); the name comes from the page (Easy Words = html[data-theme=words]). */
(function(){
  const KEY='es.install.off', DAYS=7, ua=navigator.userAgent||'';
  const standalone=()=>{ try{ return navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia('(display-mode: '+m+')').matches)||/^android-app:/.test(document.referrer||''); }catch(e){ return false; } };
  const iOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/Android/i.test(ua);
  if(!/^https?:/.test(location.protocol)||!(iOS||android)||standalone()) return;
  const off=()=>{ try{ const t=+localStorage.getItem(KEY); return t&&Date.now()-t<DAYS*864e5; }catch(e){ return false; } };
  let ev=null, installed=false;
  window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); ev=e; });
  window.addEventListener('appinstalled',()=>{ installed=true; closeIt(); const b=document.getElementById('instBtn'); if(b) b.remove(); });
  const kind=()=>{
    if(iOS){ return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua)||!/Safari/.test(ua)?'ios-other':'ios-safari'; }
    if(/SamsungBrowser/i.test(ua)) return 'samsung';
    if(/Firefox|OPR\/|Opera|EdgA|UCBrowser|; wv\)/.test(ua)) return 'generic';
    if(/Chrome\//.test(ua)) return 'chrome';
    return 'generic';
  };
  const I={
    share:'<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    add:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    dots:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>',
    menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    safari:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    home:'<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>',
    ok:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
    dl:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>'
  };
  const STEPS=()=>{
    const n=document.documentElement.dataset.theme==='words'?'Easy Words':'EasyStudy', k=kind();
    const M={
      'ios-safari':{t:'على الآيفون (Safari)',s:[[I.share,'اضغط على زر المشاركة <b>Share</b> في أسفل الشاشة'],[I.add,'اختار <b>Add to Home Screen</b> (إضافة إلى الشاشة الرئيسية)'],[I.ok,'اضغط <b>Add</b> وهتلاقي التطبيق على الشاشة الرئيسية']]},
      'ios-other':{t:'على الآيفون',s:[[I.safari,'افتح الموقع من متصفح <b>Safari</b> (انسخ الرابط والصقه فيه)'],[I.share,'اضغط على زر المشاركة <b>Share</b> في أسفل الشاشة'],[I.add,'اختار <b>Add to Home Screen</b> ثم اضغط <b>Add</b>']]},
      'chrome':{t:'على الأندرويد (Chrome)',s:[[I.dots,'اضغط على النقط الثلاث <b>⋮</b> أعلى المتصفح'],[I.dl,'اختار <b>Install app</b> (تثبيت التطبيق) أو <b>Add to Home screen</b>'],[I.ok,'اضغط <b>Install</b> وهتلاقي التطبيق على الشاشة الرئيسية']]},
      'samsung':{t:'على سامسونج (Samsung Internet)',s:[[I.menu,'اضغط على زر القائمة <b>☰</b> أسفل المتصفح'],[I.add,'اختار <b>Add page to</b> ثم <b>Home screen</b>'],[I.ok,'اضغط <b>Add</b> وهتلاقي التطبيق على الشاشة الرئيسية']]},
      'generic':{t:'على موبايلك',s:[[I.dots,'افتح قائمة المتصفح (النقط أو الخطوط في أعلى الشاشة أو أسفلها)'],[I.add,'دوّر على <b>Add to Home screen</b> أو <b>Install app</b>'],[I.home,'أكد وهتلاقي التطبيق على الشاشة الرئيسية']]}
    };
    return {name:n,k:k,...M[k]};
  };
  function closeIt(){ const p=document.getElementById('instPop'); if(p) p.remove(); }
  function open(){
    closeIt(); const d=STEPS(), canNative=!!ev&&d.k==='chrome';
    const p=document.createElement('div'); p.id='instPop'; p.className='inst-back'; p.dir='rtl';
    p.innerHTML='<div class="inst-card" role="dialog" aria-modal="true"><button class="inst-x" aria-label="إغلاق">✕</button>'+
      '<div class="inst-ic">'+I.home+'</div><h3>نزّل '+(document.documentElement.dataset.theme==='words'?'تطبيق ':'تطبيق ')+d.name+' على جهازك</h3>'+
      '<p class="inst-sub">'+d.t+' — خطوات بسيطة وبتفتحه بعد كده زي أي تطبيق</p>'+
      '<ol>'+d.s.map((s,i)=>'<li><span class="inst-n">'+(i+1)+'</span><span class="inst-i">'+s[0]+'</span><span class="inst-t">'+s[1]+'</span></li>').join('')+'</ol>'+
      (canNative?'<button class="pill inst-go">نزّل التطبيق الآن</button>':'')+
      '<button class="pill cream inst-ok">تمام</button></div>';
    document.body.appendChild(p);
    p.onclick=e=>{ if(e.target===p) closeIt(); };
    p.querySelector('.inst-x').onclick=p.querySelector('.inst-ok').onclick=closeIt;
    const g=p.querySelector('.inst-go'); if(g) g.onclick=async()=>{ try{ ev.prompt(); await ev.userChoice; }catch(e){} ev=null; closeIt(); };
  }
  function mount(){
    if(installed||off()||standalone()||document.getElementById('instBtn')) return;
    const w=document.createElement('div'); w.id='instBtn'; w.dir='rtl';
    w.innerHTML='<button class="inst-open">'+I.dl+'<span>نزّل التطبيق على جهازك</span></button>';
    document.body.appendChild(w);
    w.querySelector('.inst-open').onclick=async()=>{
      // Android (Chrome etc.): the browser gave us the install event -> install directly, no steps. Otherwise (iOS, other browsers, event not fired yet) show the steps guide.
      if(ev){ const e=ev; ev=null; try{ e.prompt(); await e.userChoice; return; }catch(x){} }
      open();
    };
  }
  setTimeout(mount,2500);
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
/* ===== js/words-data.js ===== */
/* EASY WORDS — data. The words app owns NO words: a word, its picture, syllables and sounds come BY REFERENCE from the curriculum app's own files
   (data/<subject>/subject.json = units and lessons, lesson.json "vocab" = the words), so one change there shows in both apps.
   Own here: which curriculum shows which subjects, which lessons are open (data/words/words.json), and the child's word statistics. */
const EW={ cfg:null, curr:null, cur:null, les:{}, stats:{}, log:[] };
// the subjects that have words; order = order on the home page. small/big/sub = the three lines of the icon (see words-ui.js ewIcon)
const EW_SUBJ={
  'arabic':{ name:'كلمات العربي', small:'العربي', big:'كلمات', lang:'ar' },
  'en-ol': { name:'English OL words', small:'ENGLISH', big:'OL', sub:'WORDS', lang:'en' },
  'en-al': { name:'English AL words', small:'ENGLISH', big:'AL', sub:'WORDS', lang:'en' },
  'math-ar':{ name:'رياضيات كلمات', small:'رياضيات', big:'كلمات', lang:'ar' },   // maths WORDS tabs (Ahmed 2026-11-20): Arabic maths = general, English maths = experimental (data/curriculum.json)
  'math':  { name:'Math words', small:'MATH', big:'', sub:'WORDS', lang:'en' },
  'german':{ name:'German words', small:'GERMAN', big:'', sub:'WORDS', lang:'en' }
};
// the curriculum is the child's (set in the account / student settings, js/welcome.js); nothing here picks it any more
try{ const k=kidNow(); EW.curr=k&&k.curr?currEff(k.curr):null; }catch(e){}
KID_KEYS.push('ew.stats','ew.log','ew.mappos');   // each child keeps their own word statistics (switching child reloads the page, js/welcome.js)
try{ EW.stats=JSON.parse(localStorage.getItem('ew.stats')||'{}')||{}; EW.log=JSON.parse(localStorage.getItem('ew.log')||'[]')||[]; }catch(e){}
const ewSave=()=>{ try{ localStorage.setItem('ew.stats',JSON.stringify(EW.stats)); localStorage.setItem('ew.log',JSON.stringify(EW.log.slice(-200))); }catch(e){} };
const ewN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);   // the words app speaks Arabic to the parent and child: numbers in Arabic digits

async function ewLoad(){
  let CURR0;
  await termsLoad();
  [COURSE,CURR0,EW.cfg]=await Promise.all([get(termCourseFile()),get('data/curriculum.json'),get('data/words/words.json').catch(()=>({open:[]}))]);
  EW.CURR=CURR0; CURR=CURR0;   // CURR = what the shared welcome / account code reads
  await Promise.all(Object.keys(EW_SUBJ).map(async id=>{
    const s=COURSE.subjects.find(x=>x.id===id); if(!s||!s.file) return;
    const d=await get(s.file), base=s.file.slice(0,s.file.lastIndexOf('/')+1);
    s.units=d.units; s.labels=d.labels; s.lessons=d.lessons.map(l=>({...l, id:`${s.id}-${l.folder}`, file:l.title?base+(l.src||l.folder)+'/lesson.json':null}));
  }));
}
// the choices shown on the first screen: General / Experimental / Private school (from the same data/curriculum.json the curriculum app uses)
function ewChoices(){ const C=EW.CURR; if(!C) return []; const out=C.types.filter(t=>!t.schools).map(t=>({id:t.id,ar:t.ar})); (C.schools||[]).forEach(s=>out.push({id:s.id,ar:'لغات',full:s.ar})); return out; }
// the subjects of the chosen curriculum that have words (a future subject, e.g. German, appears here once it is in EW_SUBJ and has lessons)
function ewSubjects(){
  const C=EW.CURR; if(!C||!EW.curr) return [];
  let ids=[]; const t=C.types.find(x=>x.id===EW.curr), sc=(C.schools||[]).find(x=>x.id===EW.curr);
  if(t) ids=t.subjects||[]; else if(sc){ const b=C.types.find(x=>x.id===sc.base); ids=[...(b?b.subjects:[]),...(sc.subjects||[])]; }
   // English AL = each language school's own curriculum, not ministry (Ahmed 2026-11-15): only a languages-school child gets it (the school's subjects in data/curriculum.json)
  return Object.keys(EW_SUBJ).filter(id=>ids.includes(id)).map(id=>COURSE.subjects.find(s=>s.id===id)).filter(s=>s&&s.lessons);
}
// the units of a subject as the words app shows them: only lessons that have a Words tab; unit name from the book's own unit names
// letter-lesson map label = mapLabel() in core.js (letters only)
function ewLetterName(t){ return t; }
function ewUnits(s){
  const by={}; (s.lessons||[]).forEach(l=>{ if(l.tabs&&!l.tabs.includes('words')) return; if(/^(test|تقييم|اختبار)/i.test(l.title||l.planned||'')) return; (by[l.unit]=by[l.unit]||[]).push(l); });
  // display filter only (no lesson data is touched): a lesson with no word for this child is not shown, and a unit left empty goes with it
  Object.keys(by).forEach(u=>{ by[u]=by[u].filter(l=>{ if(!l.file||!ewOpen(l.id)) return false; const L=EW.les[l.id]; return !(L&&!L.vocab.length); }); });
  return Object.keys(by).map(u=>{ const un=(s.units||[]).find(x=>x.unit==u)||{};
    return { unit:+u, name:EW_SUBJ[s.id].lang==='ar'?`الوحدة ${ewN(u)}${un.title?' · '+un.title:''}`:(un.label?(/^[\d\s]+$/.test(un.label)?`Lessons ${un.label}`:un.label):`Unit ${u}`), lessons:by[u].map((l,i)=>{ const built=!!l.file&&ewOpen(l.id), st=built?coinAccess(l,true,'l:'+l.id,i,'lesson').st:'soon';   // open | locked | soon: the dashboard's state, a paid term, credits and the free trial (js/coins.js)
      return {...l,name:(s.id==='arabic'?ewLetterName(l.title||l.planned||''):(l.title||l.planned||'')),built,st,open:st==='open',locked:st==='locked'}; }) }; })
    .filter(u=>u.lessons.length&&(s.id!=='arabic'||u.unit<=4));   // Arabic: no النحو (unit 5) and no final assessments here, they have no words (Ahmed 2026-11-16)
}
// load every built lesson of the subject (open or locked) so the lists know which ones have words
async function ewPreload(s){ await Promise.all((s.lessons||[]).filter(l=>l.file&&ewOpen(l.id)&&!(l.tabs&&!l.tabs.includes('words'))).map(l=>ewLesson(l.id).catch(()=>null))); }
const ewOpen=id=>!!(EW.cfg&&!(EW.cfg.skip||[]).includes(id)&&(EW.cfg.all||(EW.cfg.open||[]).includes(id)));
const ewSubjOf=id=>COURSE.subjects.filter(s=>id.startsWith(s.id+'-')).sort((a,b)=>b.id.length-a.id.length)[0];   // longest id: 'math-ar-u1l2' is math-ar, not math
// one open lesson with its words (loaded once; paths already resolved by the curriculum app's own fixPaths)
async function ewLesson(id){
  if(EW.les[id]) return EW.les[id];
  const s=ewSubjOf(id), m=s&&s.lessons.find(l=>l.id===id); if(!m||!m.file) return null;
  const L=fixPaths(await get(m.file),m.file); L.id=id; L.subj=s.id; L.tabs=['words','practice']; L.tabLabels={words:'كلمات',practice:'تدريبات'};
  L.vocab=(L.vocab||[]).filter(v=>v&&v.word); L.vocab.forEach((v,i)=>{ v.lid=id; v.key=id+'|'+v.word; v.ix=i; v.lang=EW_SUBJ[s.id].lang; });
  if(typeof mVocabPics==='function'&&L.vocab.some(v=>/^data:draw,/.test(v.img||''))) await mVocabPics(L);   // maths words: the pictures are drawn (js/math-draw.js)
  return EW.les[id]=L;
}
// ---- word statistics (kept on this device; later in the parent's account) ----
// a = times asked, c = times right first try, l = the last 4 results (1 right / 0 wrong)
function ewRec(v,ok){ const k=v.key||v.word, o=EW.stats[k]=EW.stats[k]||{a:0,c:0,l:[]}; o.a++; if(ok) o.c++; o.l.push(ok?1:0); if(o.l.length>4) o.l.shift(); o.t=Date.now(); ewSave(); }
// good = right the last two times (and mostly right); weak = wrong last time or mostly wrong; in between = needs review; never asked = new
function ewClass(v){ const o=EW.stats[v.key||v.word]; if(!o||!o.a) return 'new'; const last=o.l[o.l.length-1], two=o.l.slice(-2), r=o.c/o.a;
  if(last===0||r<.5) return 'weak'; if(two.length>=2&&two.every(x=>x===1)&&r>=.7) return 'good'; return 'review'; }
// every word of the open lessons of the chosen curriculum (the test builder, the report and "learn my weak words" read this)
async function ewAllWords(){ const out=[]; for(const s of ewSubjects()) for(const u of ewUnits(s)) for(const l of u.lessons){ if(!l.open) continue; const L=await ewLesson(l.id); if(L) L.vocab.forEach(v=>out.push(v)); } return out; }
;
/* ===== js/words-account.js ===== */
/* EASY WORDS — accounts. The parent login, the children, the account page, subscriptions, credits and the bell are the SHARED code of the curriculum app
   (js/welcome.js, sync.js, subs.js, coins.js, push.js); this file only tells it what is different here: the words and the report. Own data (users, subscriptions, credits)
   lives on the Easy Words Worker + database, so the two apps never mix. The child's curriculum (and grade) is the one chosen in the student settings. */
wlAbout=()=>`<div class="wl-about" dir="rtl"><p class="wl-tag">اتعلّم كلمات المنهج بلعبة مسلية للأطفال</p><ul class="wl-pts"><li>حفظ الكلمات</li><li>كتابة وتهجئة</li><li>تدريبات وصور</li></ul></div>`;
// the shared code re-applies the child's pick after a change: here it only means "this is the curriculum now"
currApply=p=>{ EW.curr=currEff(p); };
ACH.rep='<svg viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>';
acctExtraRows=()=>wlRow('ac-rep',ACH.rep,'تقرير الكلمات','');
acctExtraBind=o=>{ const b=$('.ac-rep',o); if(b) b.addEventListener('click',()=>ewReportPage(kidNow()&&kidNow().id)); };
// the line under the logo: the child's school year and the term of the lessons
function ewGradeLine(){ const k=kidNow(); return `${(k&&gradeLabel(k.grade))||'الصف الأول الابتدائي'} · ${subTermNow()==='t2'?'الترم الثاني':'الترم الأول'}`; }
;
/* ===== js/words-ui.js ===== */
/* EASY WORDS — screens: curriculum picker, home (subject icons), subject map (unit files > lesson squares > word squares). No road, no page numbers, no Arabic progress.
   Every look is in css/words.css (theme tokens + parts); this file only builds the same parts again and again from data. */
// ---- the two extra screens (test builder, report) join the curriculum app's show() ----
const ewExtra=['ewTest','ewReport'];
const _ewShow=show;
show=function(id){
  if(ewExtra.includes(id)){ stopVoice(); hideHint(); ['welcome','subjects','map','lesson','exam',...ewExtra].forEach(s=>{ const e=$('#'+s); if(e) e.hidden=s!==id; }); [document.documentElement,document.body].forEach(e=>e.dataset.view=id); return; }
  ewExtra.forEach(s=>{ const e=$('#'+s); if(e) e.hidden=true; }); _ewShow(id);
};

// ---- drawings: the logo and the subject icons use the Easy Study logo's own font, white fill, dark outline, stickers ----
const EW_STAR=(()=>{ const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?13:30; p.push((r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1)); } return 'M'+p.join('L')+'Z'; })();
function ewDefs(){
  let hatch=''; for(let i=0;i<18;i++) hatch+=`<line x1="${-60+i*7}" y1="40" x2="${-60+i*7+60}" y2="-40"/>`;
  $('#ewDefs').innerHTML=`<linearGradient id="ewg" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#d4e6fb"/></linearGradient>
  <filter id="ews" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".3"/></filter>
  <linearGradient id="ewsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f5a81c"/></linearGradient><clipPath id="ewsc"><path d="${EW_STAR}"/></clipPath>
  <g id="ewstar"><path d="${EW_STAR}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round" transform="rotate(12)"/><g transform="rotate(12)"><path d="${EW_STAR}" fill="url(#ewsg)" stroke="#1c58b8" stroke-width="2.5" stroke-linejoin="round"/><path d="M-8,-14 L-2,-24 L4,-14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/></g></g>`;
}
const ewT=(t,x,y,fs,sw,rot,ar)=>{ const a=`x="${x}" y="${y}" text-anchor="middle" class="ewt${ar?' ewa':''}" font-size="${fs}"`; const d=Math.max(3,Math.round(fs/10));   /* the logo look: white letters, a blue edge, a deeper blue extrusion below (3D) */
  return `<g transform="rotate(${rot} ${x} ${y})"><text ${a} fill="#1c4fa8" stroke="#1c4fa8" stroke-width="${sw+2}" transform="translate(0,${d})">${t}</text><text ${a} fill="url(#ewg)" stroke="#2b6bd2" stroke-width="${sw}">${t}</text></g>`; };
const ewStar=(x,y,s)=>`<g filter="url(#ews)" transform="translate(${x},${y}) scale(${s})"><use href="#ewstar"/></g>`;
// kind: 'app' | a subject id. Same layout as the Easy Study logo: small word on top, big word below, a big sticker where the star is.
function ewIcon(kind){
  if(kind==='app') return `<svg viewBox="0 0 240 240" aria-hidden="true"><g transform="translate(120 120) scale(.92) translate(-120 -120) translate(0,4)">${ewT('EASY',104,106,60,9,-5)}${ewT('WORDS',120,180,66,11,2)}${ewStar(196,78,1.05)}${ewStar(28,72,.5)}</g></svg>`;
  const d=EW_SUBJ[kind]; if(!d) return ''; const sm='<g transform="translate(120 120) scale(.76) translate(-120 -120)">', e='</g></svg>';   // (the writing stays well inside the square)
  if(d.lang==='ar') return `<svg viewBox="0 0 240 240" aria-hidden="true">${sm}${ewT(d.small,120,90,48,8,-3,1)}${ewT(d.big,120,184,70,10,2,1)}${e}`;
  if(!d.big) return `<svg viewBox="0 0 240 240" aria-hidden="true">${sm}${ewT(d.small,104,98,66,9,-5)}${ewT(d.sub,120,178,66,11,2)}${e}`;   // MATH: the size of OL / AL, the tilt and place of ENGLISH (Ahmed 2026-11-28)
  if(!d.small) return `<svg viewBox="0 0 240 240" aria-hidden="true">${sm}${ewT(d.big,120,100,70,10,-3)}${ewT(d.sub,120,182,66,11,2)}${e}`;
  return `<svg viewBox="0 0 240 240" aria-hidden="true">${sm}${ewT(d.small,88,92,35,8,-5)}${ewT(d.sub,120,178,66,11,2)}${ewT(d.big,176,134,66,9,8)}${e}`;
}

// ---- the first screen: which curriculum ----
function ewPick(){
  const L=ewChoices();
  $('#ewPick').innerHTML=`<div class="ew-logo big">${ewIcon('app')}</div><h2 class="ew-h">اختار المنهج</h2><div class="ew-picks">${L.map(c=>`<button class="ew-pickb" data-id="${c.id}"><b>${c.ar}</b>${c.full?`<small>${c.full}</small>`:''}</button>`).join('')}</div>`;
  $$('#ewPick .ew-pickb').forEach(b=>b.addEventListener('click',()=>{ EW.curr=b.dataset.id; try{ localStorage.setItem('ew.curr',EW.curr); }catch(e){} openSubjects(); }));
  show('welcome');
}

// ---- home: the subjects as icons ----
function openSubjects(){
  if(!EW.curr) return openWelcome();
  SUBJECT=null; EW.cur=null; show('subjects'); ewHome();
}
function ewHome(){
  $('#ewHomeLogo').innerHTML=ewIcon('app'); paintHud();
  $('#ewGrade').textContent=ewGradeLine(); termHello('ewGrade');
  const subs=ewSubjects(); const box=$('#ewHome'); box.dataset.n=subs.length;
  box.innerHTML=subs.map(s=>`<button class="ew-subj" data-id="${s.id}" aria-label="${EW_SUBJ[s.id].name}"><span class="ew-icon">${ewIcon(s.id)}</span></button>`).join('')||'<p class="ew-empty">قريبًا</p>';
  $$('#ewHome .ew-subj').forEach(b=>b.addEventListener('click',()=>{ blip(600); EW.cur=COURSE.subjects.find(s=>s.id===b.dataset.id); openMap(); }));
}

const EW_LOCK='<svg class="ewlock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
// ---- subject map ----
const ewPos=()=>{ try{ return JSON.parse(localStorage.getItem('ew.mappos')||'{}')||{}; }catch(e){ return {}; } };
const ewPosSet=(sid,lid,i)=>{ const P=ewPos(); P[sid]={lid,i:i||0}; try{ localStorage.setItem('ew.mappos',JSON.stringify(P)); }catch(e){} };
async function openMap(){
  try{ if(LESSON&&!LESSON.virtual&&LESSON.id&&SUBJECT&&EW.les&&EW.les[LESSON.id]&&!$('#lesson').hidden) ewPosSet(SUBJECT.id,LESSON.id,vs.i); }catch(e){}   // leaving a lesson: remember the word she stood on
  const s=EW.cur; if(!s||!EW_SUBJ[s.id]) return openSubjects();
  SUBJECT=s; busy(true);
  try{ await ewPreload(s); }catch(e){}
  busy(false); show('map'); ewDrawMap(s);
}
function ewDrawMap(s){
  $('#ewMapTitle').textContent=EW_SUBJ[s.id].name; $('#ewMapTitle').dir=EW_SUBJ[s.id].lang==='ar'?'rtl':'ltr'; paintHud();
  const ar=EW_SUBJ[s.id].lang==='ar', body=$('#ewMapBody'), prevTop=body.dataset.subj===s.id?body.scrollTop:0; body.dataset.subj=s.id; body.classList.toggle('ew-ar',ar);
  const F=EW.fold||(EW.fold={}), CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  body.innerHTML=`<div class="ew-mapbar"><button class="ew-learnpick" id="ewLearnPick" type="button">اختر مجموعة كلمات لتحفظها</button><button class="ew-foldall" id="ewFoldAll" type="button"></button></div>`+ewUnits(s).map(u=>`<section class="ew-unit${F['u'+s.id+u.unit]?' closed':''}" data-k="u${s.id}${u.unit}"><div class="ew-utab" role="button" tabindex="0" aria-expanded="${F['u'+s.id+u.unit]?'false':'true'}" dir="${ar?'rtl':'ltr'}"><span>${u.name}</span><i class="ew-chev">${CHEV}</i></div><div class="ew-ubody">`+u.lessons.map(l=>{
    const L=l.open&&EW.les[l.id], num=ar?ewN(l.lesson):l.lesson, fk='l'+l.id;
    return `<div class="ew-lrow${L?'':' solo'}${F[fk]?' closed':''}" data-k="${fk}"><div class="ew-lwrap"><button class="ew-lsq${l.open?'':l.locked?' soon locked':' soon'}" data-id="${l.id}" ${l.open||l.locked?'':'disabled'}><b class="ew-lnum">${num}</b><span class="ew-lname" dir="${ar?'rtl':'ltr'}">${lessonTitleHTML(l.name)||l.name}</span>${l.open?'':l.locked?`<i class="lk">${EW_LOCK} مقفول</i>`:'<i>قريبًا</i>'}</button>${L?`<button class="ew-lfold" type="button" aria-label="${l.name}" aria-expanded="${F[fk]?'false':'true'}">${CHEV}</button>`:''}</div>`+
      (L?`<div class="ew-words">${L.vocab.map((v,i)=>`<button class="ew-wsq" data-id="${l.id}" data-i="${i}" aria-label="${v.word}"><span class="ew-wimg">${v.img?`<img src="${v.img}" alt=""${/\.png$/i.test(v.img)?' class="cut"':''}>`:''}</span><b dir="${ar?'rtl':'ltr'}">${v.word}</b>${(VDONE[l.id]||[]).includes(v.word)?`<span class="vst">${STAR(true)}</span>`:''}</button>`).join('')}</div>`:'')+`</div>`; }).join('')+`</div></section>`).join('');
  // expand / collapse: whole map (button, top right), one unit (arrow on its tab), one lesson's words (arrow on the lesson)
  $('#ewLearnPick').addEventListener('click',()=>{ blip(600); ewTestOpen('learn'); });
  const fa=$('#ewFoldAll'), sync=()=>{ const any=$$('#ewMapBody .ew-unit:not(.closed)').length||$$('#ewMapBody .ew-lrow:not(.solo):not(.closed)').length; fa.dataset.mode=any?'close':'open'; fa.innerHTML=`<i class="ew-chev">${CHEV}</i>`; fa.setAttribute('aria-label',any?'إغلاق الكل':'فتح الكل'); };
  const setU=(e,c)=>{ e.classList.toggle('closed',c); F[e.dataset.k]=c; e.querySelector('.ew-utab').setAttribute('aria-expanded',c?'false':'true'); };
  const setL=(e,c)=>{ e.classList.toggle('closed',c); F[e.dataset.k]=c; const b=e.querySelector('.ew-lfold'); if(b) b.setAttribute('aria-expanded',c?'false':'true'); };
  $$('#ewMapBody .ew-utab').forEach(h=>{ const go=()=>{ blip(600); const e=h.parentNode; setU(e,!e.classList.contains('closed')); sync(); }; h.addEventListener('click',go); h.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); go(); } }); });
  $$('#ewMapBody .ew-lfold').forEach(b=>b.addEventListener('click',()=>{ blip(600); const e=b.closest('.ew-lrow'); setL(e,!e.classList.contains('closed')); sync(); }));
  fa.addEventListener('click',()=>{ blip(600); const c=fa.dataset.mode==='close'; $$('#ewMapBody .ew-unit').forEach(e=>setU(e,c)); $$('#ewMapBody .ew-lrow:not(.solo)').forEach(e=>setL(e,c)); sync(); });
  sync();
  $$('#ewMapBody .ew-lsq:not(.soon)').forEach(b=>b.addEventListener('click',()=>{ blip(600); ewOpenLesson(b.dataset.id,0); }));
  $$('#ewMapBody .ew-lsq.locked').forEach(b=>b.addEventListener('click',()=>{ blip(600); const l=ewUnits(s).flatMap(u=>u.lessons).find(x=>x.id===b.dataset.id); if(l) lockTap('lesson',l,coinAccess(l,true,'l:'+l.id,0,'lesson').coins,`<span class="jlockbig">${EW_LOCK}</span>`,()=>openMap()); }));   // js/coins.js: open with credits or a subscription
  $$('#ewMapBody .ew-wsq').forEach(b=>b.addEventListener('click',()=>{ blip(600); ewOpenLesson(b.dataset.id,+b.dataset.i,true); }));
  // MAP POSITION (Ahmed 2026-12-09, firm; guard tools/check/map_return.js): the map ALWAYS stands on the lesson / word the child last opened or left,
  // from every way back (back arrow, stars popup, test back, locked popup, reopening the app). It is stored per subject (ew.mappos), never used up, never reset to the top.
  const P=ewPos()[s.id]; let t=null;
  if(P){ const row=body.querySelector(`.ew-lrow[data-k="l${P.lid}"]`); if(row){ t=row; if(!row.classList.contains('closed')&&!row.closest('.ew-unit.closed')){ const w=row.querySelectorAll('.ew-wsq')[P.i||0]; if(w) t=w; } if(t===row&&row.closest('.ew-unit.closed')) t=row.closest('.ew-unit'); } }
  const go=()=>{ if(t){ const br=body.getBoundingClientRect(), tr=t.getBoundingClientRect(); body.scrollTop=Math.max(0,body.scrollTop+tr.top-br.top-body.clientHeight*.25); } else body.scrollTop=prevTop; };
  go(); requestAnimationFrame(()=>{ go(); setTimeout(go,250); });
}
;
/* ===== js/words-lesson.js ===== */
/* EASY WORDS — the lesson screen. It IS the curriculum app's lesson screen (js/lesson.js tab bar + js/vocab.js words template: say the word 2 times with its syllables,
   helper buttons, then the child writes it). Only two tabs: Words (that template, untouched) and Practice (js/words-practice.js). */
TABS.practice=['Practice','quiz']; PARTS.push(['practice','Practice']);
// the dots under the question: one per QUESTION of the round; the one on screen is solid; tap a dot to go to that question
function lnavPaint(){
  const d=$('#lmDots'); if(!d) return;
  if(tab!=='practice'||!ep.qs||ep.qs.length<2||!ep.qs[ep.i]){ d.hidden=true; d.innerHTML=''; return; }
  const cur=ep.i; d.hidden=false; d.innerHTML=ep.qs.map((q,k)=>`<button class="ldot${k===cur?' on':''}${q.done?' done':''}" aria-label="${k+1}"></button>`).join('');
  $$('.ldot',d).forEach((b,k)=>b.addEventListener('click',()=>epGo(k)));
  const on=$('.ldot.on',d); if(on) d.scrollLeft=on.offsetLeft-d.clientWidth/2+on.offsetWidth/2;
}
// the subject decides the text language (isAr) and keyboard: a mixed list (weak words, test) switches it word by word
function ewSubjFor(v){ const s=v&&ewSubjOf(v.lid||''); if(s&&SUBJECT!==s){ SUBJECT=s; subjDir(); } }
const _ewRender=vRender; vRender=function(f){ if(LESSON&&LESSON.virtual) ewSubjFor(LESSON.vocab[vs.i]); return _ewRender(f); };
const _ewStop=stopVoice; stopVoice=function(){ if(typeof ep!=='undefined') ep.run++; return _ewStop.apply(this,arguments); };
const _ewSwitch=switchTab;
switchTab=function(t,at){
  const L=$('#lesson'); L.classList.remove('ptab','qtab');
  if(t!=='practice'){ const r=_ewSwitch(t,at); lnavPaint(); return r; }
  setLook(t); if(WP.saved) wpClose(); stopVoice(); { const r=$('#lmeta .lm-r'); if(r) r.innerHTML=''; } hideHint();
  L.classList.remove('vtab','story','poem'); document.body.classList.remove('typing','kb');
  tab=t; paintTabs(); L.classList.add('qtab','ptab'); setRail([]); epStart(); pop('#stage > *',{scale:.85,y:10});
};
function ewTitle(L,s){
  const ar=EW_SUBJ[s.id].lang==='ar';
  return L.virtual?L.title:L.head!=null?L.head+L.title:ar?`الوحدة ${ewN(L.unit)} - الدرس ${ewN(L.lesson)} - ${L.title}`:`Unit ${L.unit} - Lesson ${L.lesson} - ${L.title}`;
}
// open a prepared lesson object (a real lesson, or a made-up one of words picked from many lessons)
function ewEnter(L,at){
  stopVoice(); LESSON=L; if(typeof trackLesson==='function'&&L&&L.id&&!/^ew-/.test(String(L.id))) trackLesson(L.id);   // js/track.js (not the virtual weak-words / test lists)
 if(typeof libSplitFix==='function') libSplitFix(L.vocab); player.bufs={}; player.ready=null; rd.page=1; rd.done={}; rd.halted=false; rd.hold=false; vs.i=Math.max(0,Math.min(at||0,L.vocab.length-1));
  const s=ewSubjOf(L.vocab[0]?L.vocab[0].lid:L.id)||SUBJECT; SUBJECT=s; show('lesson'); $('#lesson').classList.toggle('ewtest',L.epSrc==='test');   // a test has no tabs
  $('#lessonMeta').textContent=L.virtual?'Easy Words':EW_SUBJ[s.id].name; $('#lessonTitle').textContent=ewTitle(L,s);
  $('#lessonTitle').dir=L.virtual||EW_SUBJ[s.id].lang==='ar'?'rtl':'ltr';
  switchTab(L.startTab||'words'); fitTitle(); pop('.l-head > *',{y:-20}); pop('.tabs .tab',{y:30,delay:.1});
}
async function ewOpenLesson(id,at,_w,_ok){
  if(!_ok){ const sj=ewSubjOf(id), l=sj&&sj.lessons.find(x=>x.id===id); if(l&&lockGuard(l,()=>ewOpenLesson(id,at,_w,1),true)) return; }   // js/coins.js: a word of a locked lesson shows the locked popup
  stopVoice(); busy(true); let L=null; try{ L=await ewLesson(id); }catch(e){} busy(false);
  if(!L) return message('أوبس!','الدرس ما اتفتحش. اتأكد من النت وجرب تاني.');
  SUBJECT=ewSubjOf(id); EW.cur=SUBJECT; L.virtual=false; ewPosSet(SUBJECT.id,id,at||0); ewEnter(L,at);
}
// a lesson made of chosen words (weak words, a test): same lesson screen, same two tabs
function ewVirtual(id,title,vocab,extra){
  const src=EW.les[vocab[0]&&vocab[0].lid]||{};
  return Object.assign({id,title,vocab,virtual:true,tabs:['words','practice'],tabLabels:{words:'كلمات',practice:'تدريبات'},hints:src.hints||{},base:'',unit:0,lesson:0,subj:src.subj,vocabRepeats:src.vocabRepeats||3},extra||{});
}
// the words tab ends with the same stars popup as the curriculum app; its "Map" button comes back to the units
$('#lvlMap').textContent='الدروس'; $('#lvlAgain').textContent='تاني';
;
/* ===== js/words-practice.js ===== */
/* EASY WORDS — the Practice tab. A few question TEMPLATES (not one page per question); every round is made from DATA: the words of the lesson (or of the chosen
   units / lessons / words in a test, or the child's weak words), picked at random each time, so the missing letters, the scrambled word, the pictures to link
   are different on every round. Template list (Ahmed 2026-11-13): missing letter(s) · put the letters in order · picture, write the whole word · link words to pictures.
   Words are shown with the curriculum app's ONE word component (wsFill, js/wordslots.js); the picture/head/dots parts reuse the curriculum app's question layout (.quiz). */
const ep={ run:0, qs:[], i:0, bad:0, pool:[], n:5, types:[], src:'lesson', busy:false, held:null };
const EP_TASK={ ar:{ puzzle:'ركّب الكلمة', missing:'اكتب الحرف الناقص', missing2:'اكتب الحروف الناقصة', order:'رتّب الحروف علشان تكوّن الكلمة', picture:'اكتب اسم الصورة', match:'وصّل كل كلمة بصورتها' },
  en:{ puzzle:'Put the pieces together to make the word', missing:'Write the missing letter', missing2:'Write the missing letters', order:'Put the letters in order to make the word', picture:'Write the name of the picture', match:'Match each word with its picture' } };
// the question header is read in the MAN's voice from a recorded clip (am_michael English, Shakir Arabic - tools/audio/voices.json), never the device's speech voice (a woman's)
const epTaskSay=(lg,task)=>playFile(`data/words/task/${lg}-${task}.mp3`).catch(()=>tts(EP_TASK[lg][task],lg,.85));
const epShuffle=a=>{ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };
const epGl=w=>glyphs(String(w)), epIdx=w=>epGl(w).map((g,i)=>g===' '?-1:i).filter(i=>i>=0);   // glyph numbers that are letters (not spaces)
const epWait=(ms,run)=>new Promise((ok,no)=>setTimeout(()=>run===ep.run?ok():no('stop'),ms));
const epSay=v=>Promise.race([sayWord(v).catch(()=>0),new Promise(r=>setTimeout(r,2600))]);
// puzzle: a word with 2 or more syllables (its book "parts") becomes ONE piece per syllable (tomato = to-ma-to = 3 pieces); a piece is said with its syllable's sound
function epPuz(v){ const P=(v.parts||[]).filter(x=>x&&x.t); if(P.length<2||!P.every(x=>x.audio)) return null;
  return P.map(x=>({t:x.t,audio:[x.audio]})); }
const EP_CAN={
  missing:(v)=>epIdx(v.word).length>=3,
  order:(v)=>epIdx(v.word).length>=3,
  picture:(v)=>!!v.img,
  puzzle:(v)=>!!v.img&&epPuz(v)!==null,
  match:(v,pool)=>!!v.img&&pool.filter(x=>x.img).length>=3
};
// the round is MIXED (Ahmed 2026-12-29): each question template gets `per` questions (words at random), then all of them are mixed so two questions in a row are
// never of the same kind (and not of the same word when it can be helped). The dots under the question and the stars are the questions of the whole round.
function epBuild(pool,per,types){
  const lists=[];
  types.forEach((t,ti)=>{
    const per_=Array.isArray(per)?per[ti]:per; if(!per_) return;   // (a test: the number asked for is shared out between the kinds, so it is exact)
    const ok=pool.filter(v=>EP_CAN[t](v,pool)); if(!ok.length) return;
    const list=[]; let bag=[], last=null;
    for(let k=0;k<per_;k++){
      if(!bag.length) bag=epShuffle(ok);
      let v=bag.pop(); if(ok.length>1&&v===last&&bag.length){ const w=bag.pop(); bag.push(v); v=w; }
      last=v; const q={t,v};
      if(t==='missing'){ const ix=epIdx(v.word), many=ix.length>=6; q.hide=epShuffle(ix).slice(0,many?2:1).sort((a,b)=>a-b); }
      if(t==='match'){ const others=epShuffle(pool.filter(x=>x.img&&x!==v&&x.word!==v.word)); q.set=epShuffle([v,...others.slice(0,Math.min(3,others.length))]); }
      list.push(q);
    }
    lists.push(list);
  });
  return epMix(lists);
}
function epMix(lists){
  const out=[]; let prev=null;
  for(;;){
    const left=lists.filter(l=>l.length); if(!left.length) return out;
    let c=left.filter(l=>!prev||l[0].t!==prev.t); if(!c.length) c=left;
    const max=Math.max(...c.map(l=>l.length)); c=c.filter(l=>l.length>=max-1);   // the kind with many left goes first, so no kind piles up at the end
    const other=l=>l.findIndex(q=>!prev||q.v!==prev.v), fresh=c.filter(l=>other(l)>=0), list=epShuffle(fresh.length?fresh:c)[0];
    prev=list.splice(Math.max(0,other(list)),1)[0]; out.push(prev);
  }
}
// start a round. o = {pool,n,types,src,title} or nothing = the open lesson's own words
function epStart(o){
  o=o||{}; ep.run++; ep.pool=(o.pool||(LESSON.ep&&LESSON.ep.pool)||LESSON.vocab).filter(v=>v&&v.word);
  ep.n=o.n||(LESSON.ep&&LESSON.ep.n)||(EW.cfg&&EW.cfg.questions)||5;
  ep.types=(o.types||(LESSON.ep&&LESSON.ep.types)||(EW.cfg&&EW.cfg.types)||['match','puzzle','missing','order','picture']).filter(t=>EP_CAN[t]&&ep.pool.some(v=>EP_CAN[t](v,ep.pool)));
  ep.src=o.src||LESSON.epSrc||'lesson'; ep.i=0; ep.bad=0; ep.busy=false; ep.lastT='';
  if(!ep.pool.length){ $('#stage').innerHTML='<div class="ew-empty">مفيش كلمات للتدريب</div>'; return; }
  if(!ep.types.length) ep.types=['order'];
  const total=!!(o.n||(LESSON.ep&&LESSON.ep.n)); let per=ep.n; if(total){ const k=ep.types.length, b=Math.floor(ep.n/k), r=ep.n%k; ep.types=epShuffle(ep.types); per=ep.types.map((_,i)=>b+(i<r?1:0)); }
  ep.qs=epBuild(ep.pool,per,ep.types); epLayout(); epShow();
}
function epLayout(){ const L=$('#lesson'), land=innerWidth>innerHeight*1.1; L.classList.toggle('q-land',land); L.classList.toggle('q-port',!land); }
addEventListener('resize',()=>{ if(tab==='practice') epLayout(); });
function epDots(){ return ep.qs.map((_,k)=>`<i data-i="${k}">${STAR(false)}</i>`).join(''); }
function epHelpBtn(fn){   // the Help bulb always stands right beside the speaker (in the word row; the link question has no word row, so it stands in the header row): the page never moves
  const r=$('#lmeta .lm-r'); if(r) r.replaceChildren(); const w=$('#stage .quiz.ep'); if(!w) return;
  let hb=$('.qhelpb',w); if(!hb){ hb=helpBtn('qhelpb','ساعدني'); const wd=$('.qword',w); (wd&&!wd.hidden?wd:$('.qhead',w)).append(hb); }
  hb.classList.toggle('off',!fn); hb.disabled=!fn; hb.onclick=fn?()=>{ if(!ep.busy) fn(); }:null; }
function epShow(){
  const q=ep.qs[ep.i], st=$('#stage'); stopVoice(); const run=ep.run; ep.busy=false; hideHint();   // (stopVoice makes a new run number: the question before can no longer act)
  const s=ewSubjOf(q.v.lid||'')||SUBJECT; if(s&&SUBJECT!==s){ SUBJECT=s; subjDir(); }
  if(kbTyping()) kbKeep(); st.innerHTML=''; const w=el('div','quiz ep'), say=typeof SAY_LN==='string'?SAY_LN:ICON.sound, task=q.t==='missing'&&q.hide.length>1?'missing2':q.t, lg=EW_SUBJ[(ewSubjOf(q.v.lid||'')||{}).id]?.lang==='ar'?'ar':'en';
  w.dataset.type=q.t==='match'?'link':q.t==='puzzle'?'puzzle':'type'; w.dataset.ep=q.t; w.lang=EW_SUBJ[(ewSubjOf(q.v.lid||'')||{}).id]?.lang==='ar'?'ar':'en';
  w.innerHTML=`<div class="qhead"><span class="qtask">${EP_TASK[lg][task]}</span></div><div class="qdots"></div>
    <div class="qword" dir="ltr"><b></b><button class="qsay" aria-label="اسمع">${say}</button></div><div class="qplay"></div><div class="qans"></div>`;
  st.append(w); const dots=$('.qdots',w); dots.style.setProperty('--n',ep.qs.length); dots.innerHTML=epDots();
  $$('i',dots).forEach(d=>{ const k=+d.dataset.i; d.classList.toggle('cur',k===ep.i); if(k<ep.i){ d.innerHTML=STAR(true); d.classList.add('got'); } });
  $('.qword .qsay',w).addEventListener('click',e=>{ e.stopPropagation(); epSay(q.v); });
  q.bad=0; q.try=0;
  // the header is read when the KIND of question changes from the one before, and again when it is tapped
  const tk=$('.qtask',w), say_task=()=>{ tk.classList.add('lit'); const dn=()=>tk.classList.remove('lit'); return epTaskSay(lg,task).then(dn,dn); };
  ep.taskP=ep.lastT!==task?say_task():Promise.resolve(); ep.lastT=task; tk.addEventListener('click',()=>{ if(!ep.busy) say_task(); });
  ({missing:epMissing,order:epOrder,picture:epPicture,match:epMatch,puzzle:epPuzzle})[q.t](q,w,run); lnavPaint(); if(q.t==='order'||q.t==='match'||q.t==='puzzle') kbDrop();
  if(anim) G.fromTo(w,{opacity:0,y:14},{opacity:1,y:0,duration:.25});
}
// the right answer: celebrate, say the word, record it for the report, next question
async function epRight(q,w,run,wordsOk,lastV){
  if(ep.busy||run!==ep.run) return; ep.busy=true; epHelpBtn(null);
  const bad=q.t==='match'?(wordsOk.some(x=>!x.ok)):q.bad; if(bad) ep.bad++;
  if(q.t==='match') wordsOk.forEach(x=>ewRec(x.v,x.ok)); else ewRec(q.v,!q.bad);
  q.done=1; const d=$(`.qdots i[data-i="${ep.i}"]`,w); if(d){ d.innerHTML=STAR(true); d.classList.add('got'); if(anim) G.fromTo(d,{scale:1.8},{scale:1,duration:.6,ease:'elastic.out(1.2,.4)'}); }
  if(lastV){ vStop(); try{ await epSay(lastV); }catch(e){} if(run!==ep.run) return; }   // link: the LAST pair's word is read to the end before the celebration (Ahmed 2026-12-29)
  celebrate(q.t==='match'?$('.epm',w):q.t==='puzzle'?($('.qxpword',w)||w):($('.qword b',w)||w));
  { const nq=ep.qs[ep.i+1], ip=$('#qin'); if(nq&&(nq.t==='missing'||nq.t==='picture')) { if(!ip||document.activeElement!==ip) kbKeep(); } else if(ip) ip.blur(); }
  try{ if(q.t!=='match'&&q.t!=='puzzle') await epSay(q.v); await epWait(900,run); }catch(e){ return; }
  if(run!==ep.run) return;
  if(ep.i<ep.qs.length-1){ ep.i++; epShow(); } else epFinish();
}
const epMark=/^[ؐ-ًؚ-ٰٟۖ-ۭ]$/;
// typing a hidden letter (missing letter(s) and "write the whole word"): same typing behaviour as the words tab (a wrong letter is never written; the place shakes)
function epTyper(q,w,hide,run){
  const box=$('.qword b',w), gl=epGl(q.v.word), ar=!!(SUBJECT&&SUBJECT.rtl), inp=el('input','qin'); let k=0, typed='';
  wsFill(box,q.v.word,{hide,ltr:!ar}); wsCur(box);
  Object.assign(inp,{type:'text',id:'qin',autocomplete:'off',spellcheck:false}); wsInput(inp,q.v.word,ar?'ar':'en'); inp.setAttribute('enterkeyhint','done'); $('.qword',w).append(inp);
  wsUmlaut(inp,$('.qword',w),q.v.word);
  const lt=i=>$(`.lt[data-i="${i}"]`,box);
  inp.addEventListener('input',()=>{
    if(ep.busy||run!==ep.run) return; hideHint(); const val=inp.value.replace(/\s/g,'');
    if(val.startsWith(typed)){
      for(const ch of val.slice(typed.length)){
        if(k>=hide.length) break; const want=gl[hide[k]];
        if(ar&&epMark.test(ch)){ typed+=ch; continue; }
        if(sameLetter(ch,want)){ const b=lt(hide[k]); b.classList.remove('hid','peek'); b.classList.add('got'); typed+=ch; blip(560+k*40,.05); if(anim&&!ar) G.fromTo(b,{scale:1.3},{scale:1,duration:.35,ease:'back.out(3)'}); k++; wsCur(box); }
        else { tone(170,'square',.06,.18); wsBad(lt(hide[k])||box); q.bad=1; break; }
      }
    }
    inp.value=typed; if(k>=hide.length) epRight(q,w,run);
  });
  $('.qword',w).addEventListener('click',e=>{ if(!e.target.closest('.qsay')) inp.focus({preventScroll:true}); });
  epHelpBtn(()=>{ if(k>=hide.length) return; const b=lt(hide[k]); if(!b) return; b.classList.add('peek'); setTimeout(()=>b.classList.remove('peek'),tokMs('--help-letter-ms',1500)); inp.focus({preventScroll:true}); });
  inp.focus({preventScroll:true}); setTimeout(()=>{ if(run===ep.run&&tab==='practice'&&document.activeElement!==inp) inp.focus({preventScroll:true}); },250);   // (a phone only opens the keyboard right after a tap; the first question comes from a tap on the Practice tab)
  return inp;
}
function epPic(q,w){ if(q.v.img){ $('.qplay',w).append(el('div','qpic one',`<img src="${q.v.img}" alt=""${/\.png$/i.test(q.v.img)?' class="cut"':''}>`)); } }
// 1) missing letter(s)
function epMissing(q,w,run){ epPic(q,w); epTyper(q,w,q.hide,run); const tp=ep.taskP||Promise.resolve(); tp.then(()=>setTimeout(()=>{ if(run===ep.run) epSay(q.v); },400)); }
// 3) a picture, write the whole word
function epPicture(q,w,run){ epPic(q,w); epTyper(q,w,epIdx(q.v.word),run); }
// 2) the letters scrambled: tap them in order
function epOrder(q,w,run){
  epPic(q,w); const box=$('.qword b',w), gl=epGl(q.v.word), ix=epIdx(q.v.word), ar=!!(SUBJECT&&SUBJECT.rtl);
  wsFill(box,q.v.word,{hide:true,ltr:!ar}); wsCur(box);
  let tiles=epShuffle(ix.map(i=>({i,g:gl[i]}))); for(let t=0;t<6&&ix.length>1&&tiles.every((x,k)=>x.i===ix[k]);t++) tiles=epShuffle(tiles);
  const ans=$('.qans',w); ans.classList.add('ep-tiles'); ans.dir=ar?'rtl':'ltr'; let k=0;
  tiles.forEach(t=>{ const b=el('button','eptile',`<span class="${/[؀-ۿ]/.test(t.g)?'ewa':''}">${t.g}</span>`); b.dataset.i=t.i;
    b.addEventListener('click',()=>{ if(ep.busy||run!==ep.run||b.disabled) return; const want=gl[ix[k]];
      if(sameLetter(t.g,want)){ const l=$(`.lt[data-i="${ix[k]}"]`,box); l.classList.remove('hid','peek'); l.classList.add('got'); b.disabled=true; b.classList.add('used'); blip(560+k*40,.05); k++; wsCur(box); if(k>=ix.length) epRight(q,w,run); }
      else { tone(170,'square',.06,.18); q.bad=1; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),450); } });
    ans.append(b); });
  epHelpBtn(()=>{ const want=gl[ix[k]]; const hit=$$('.eptile:not(.used)',ans).find(b=>{ const g=gl[+b.dataset.i]; return sameLetter(g,want); }); if(hit){ hit.classList.add('glow'); setTimeout(()=>hit.classList.remove('glow'),tokMs('--help-pick-ms',2000)); } });
}
// 5) puzzle: the picture on top, an empty frame with one place per syllable, the pieces to drag in (the curriculum app's own merge puzzle board, js/puzzle.js); the whole word is said as ONE clip when it is complete
function epPuzzle(q,w,run){
  const ar=!!(SUBJECT&&SUBJECT.rtl), pz=epPuz(q.v), qp=$('.qplay',w); $('.qword',w).hidden=true; epPic(q,w);
  const seq=async fs=>{ const vr=vs.run; for(const f of fs){ if(vr!==vs.run||run!==ep.run) return; await playFile(f); } };
  const b=puzzleBoard(qp,{pieces:pz.map(x=>x.t),word:q.v.word,rtl:ar,say:i=>{ vStop(); return seq(pz[i].audio); },whole:()=>epSay(q.v),alive:()=>run===ep.run&&tab==='practice',done:()=>epRight(q,w,run)});
  epHelpBtn(()=>{ const p=b.pieces.find(x=>!x.in); if(!p) return; p.e.classList.add('glow'); setTimeout(()=>p.e.classList.remove('glow'),tokMs('--help-pick-ms',2000)); });
}
// 4) link every word to its picture: the curriculum app's own link board (classes, line drawing, layout), drag a line or tap the word then the picture
function epMatch(q,w,run){
  $('.qword',w).hidden=true; const set=q.set, ok=set.map(v=>({v,ok:true})), n=set.length;
  const items=set.map(v=>({word:v.word,picSrc:v.img})), bd=el('div','qlink'); bd.dataset.n=n; bd.style.setProperty('--n',n); bd._set={items,layout:$('#lesson').classList.contains('q-land')?'':'cols'}; bd._pairs=[];
  const wd=el('div','qlw'), pc=el('div','qlp'); let ord=items.map((_,k)=>k); for(let t=0;t<30;t++){ ord.sort(()=>Math.random()-.5); if(n<2||ord.every((v,k)=>v!==k)) break; }
  set.forEach((v,k)=>{ const b=el('button','qlk qlkw',`<b dir="${v.lang==='ar'?'rtl':'ltr'}">${v.word}</b>`); b.dataset.k=k; wd.append(b); });
  ord.forEach(k=>{ const b=el('button','qlk qlkp',`<img src="${items[k].picSrc}" alt="" draggable="false">`); b.dataset.k=k; b.setAttribute('aria-label','Picture'); pc.append(b); });
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','qlsvg'); bd.append(wd,pc,svg); $('.qplay',w).append(bd);
  let drag=null, sel=null, done=0; const rel=(x,y)=>{ const B=bd.getBoundingClientRect(); return [x-B.left,y-B.top]; }, kind=b=>b.classList.contains('qlkw')?'w':'p';
  const tmp=()=>{ let l=$('.qtmp',svg); if(!l){ l=document.createElementNS('http://www.w3.org/2000/svg','line'); l.setAttribute('class','qtmp'); svg.append(l); } return l; };
  const clearSel=()=>{ if(sel){ sel.classList.remove('sel'); sel=null; } };
  const tryJoin=(a,b)=>{ const wb=kind(a)==='w'?a:b, pb=wb===a?b:a;
    if(wb.dataset.k!==pb.dataset.k){ const l=qLinkLine(bd,wb,pb,'qlj bad'); setTimeout(()=>l.remove(),500); qBad([wb,pb]); ok[+wb.dataset.k].ok=false; return; }
    wb.classList.add('done'); pb.classList.add('done'); bd._pairs.push([wb,pb]); const l=qLinkLine(bd,wb,pb);
    if(anim){ const len=l.getTotalLength?l.getTotalLength():300; G.fromTo(l,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:.35,ease:'power2.out'}); }
    blip(620+done*60,.06); done++; if(done>=n) return epRight(q,w,run,ok,set[+wb.dataset.k]); celebrate(pb); epSay(set[+wb.dataset.k]); };
  bd.addEventListener('pointerdown',e=>{ const b=e.target.closest('.qlk'); if(!b||ep.busy||run!==ep.run) return; e.preventDefault(); hideHint();
    if(b.classList.contains('done')){ if(kind(b)==='w') epSay(set[+b.dataset.k]); return; }
    drag={b,x:e.clientX,y:e.clientY,moved:false}; try{ bd.setPointerCapture(e.pointerId); }catch(_){} });
  bd.addEventListener('pointermove',e=>{ if(!drag) return; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) return; drag.moved=true;
    const [a,b]=qAnchor(bd,drag.b,kind(drag.b)==='w'), [x,y]=rel(e.clientX,e.clientY), l=tmp(); l.setAttribute('x1',a); l.setAttribute('y1',b); l.setAttribute('x2',x); l.setAttribute('y2',y); });
  const end=e=>{ if(!drag) return; const d=drag; drag=null; const l=$('.qtmp',svg); if(l) l.remove();
    const t=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY); let tb=t&&t.closest&&t.closest('.qlk');
    if(e.type==='pointerup'&&(!tb||kind(tb)===kind(d.b))){ let best=null,bd2=1e9; $$('.qlk',bd).forEach(c=>{ if(kind(c)===kind(d.b)||c.classList.contains('done')) return; const r=c.getBoundingClientRect(), dx=Math.max(r.left-e.clientX,0,e.clientX-r.right), dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom), dd=Math.hypot(dx,dy); if(dd<bd2){ bd2=dd; best=c; } }); tb=bd2<=60?best:null; }
    if(e.type==='pointercancel') return;
    if(d.moved){ clearSel(); if(tb&&tb!==d.b&&kind(tb)!==kind(d.b)&&!tb.classList.contains('done')) tryJoin(d.b,tb); return; }
    if(kind(d.b)==='w') epSay(set[+d.b.dataset.k]);
    if(sel&&sel!==d.b&&kind(sel)!==kind(d.b)){ const a=sel; clearSel(); tryJoin(a,d.b); return; }
    if(sel===d.b){ clearSel(); return; } clearSel(); sel=d.b; d.b.classList.add('sel'); };
  bd.addEventListener('pointerup',end); bd.addEventListener('pointercancel',end);
  qLinkRefresh($('#lesson').classList.contains('q-land'));
  epHelpBtn(()=>{ const wb=$$('.qlkw',bd).find(b=>!b.classList.contains('done')); if(!wb) return; [wb,$$('.qlkp',bd).find(b=>b.dataset.k===wb.dataset.k)].forEach(x=>{ x.classList.add('qhl'); setTimeout(()=>x.classList.remove('qhl'),tokMs('--help-pick-ms',2000)); }); });
}
addEventListener('resize',()=>{ if(tab==='practice'&&$('.qlink')){ epLayout(); qLinkRefresh($('#lesson').classList.contains('q-land')); } });
// end of a round: the lesson's practice star is earned; a test is logged for the report; the stars popup (js/words-popup.js)
function epFinish(){
  const n=ep.qs.length, right=n-ep.bad;
  EW.log.push({t:Date.now(),n,right,src:ep.src}); ewSave();
  if(ep.src==='lesson'&&LESSON&&!LESSON.virtual){ const id=LESSON.id; STARS[id]=STARS[id]||{}; if(!STARS[id].practice){ STARS[id].practice=1; try{ localStorage.setItem('zoom-stars',JSON.stringify(STARS)); }catch(e){} } paintHud(); paintTabs(); }
  epHelpBtn(null); ewPopup('practice',{right,n});
}

// move between QUESTIONS: the dots under the question, or a swipe with the finger / drag with the mouse on the question
function epGo(i){ if(ep.busy||i<0||i>=ep.qs.length||i===ep.i) return; blip(600); ep.i=i; epShow(); }
(()=>{ let d=null; const st=$('#stage');
  st.addEventListener('pointerdown',e=>{ if(tab!=='practice'||e.target.closest('.qlk,.eptile,input,button')) return; d={x:e.clientX,y:e.clientY}; });
  const end=e=>{ if(!d) return; const dx=e.clientX-d.x, dy=e.clientY-d.y; d=null; if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5) epGo(ep.i+(dx<0?1:-1)); };
  st.addEventListener('pointerup',end); st.addEventListener('pointercancel',()=>{ d=null; }); })();
;
/* ===== js/words-test.js ===== */
/* EASY WORDS — the test builder (the ? button on a subject). The parent marks whole units, single lessons, single words, or any mix; chooses how many questions
   and which kinds; the questions then run one by one in the practice tab's own templates (not one test page). Units / lessons / words are collapsed:
   a tap opens one, the next tap closes it (the map itself keeps everything open). */
const et={ sel:new Set(), n:10, types:new Set(['missing','order','picture','match','puzzle']), open:new Set() };
const ET_TYPES=[['missing','حرف ناقص'],['order','ترتيب الحروف'],['picture','إملاء الكلمة'],['match','توصيل'],['puzzle','تركيب الكلمة']];
async function ewTestOpen(mode){
  const s=EW.cur; if(!s) return;
  busy(true); try{ await ewPreload(s); }catch(e){} busy(false);
  et.mode=mode==='learn'?'learn':'test'; et.sel=new Set(); et.open=new Set(); show('ewTest'); ewtDraw(s);
}
function ewtDraw(s){
  const ar=EW_SUBJ[s.id].lang==='ar', body=$('#ewTestBody'); body.scrollTop=0; const learn=et.mode==='learn'; $('#ewTestTitle').textContent=learn?'اختر مجموعة كلمات لتحفظها':'اختبار';
  const units=ewUnits(s), dir=ar?'rtl':'ltr';
  // the choices first (how many, which kinds, weak words only, start), then the lessons / words in the map's own look (smaller squares); not chosen = faded, chosen = full colour
  body.innerHTML=`<div class="ew-mapbar"><button class="ew-foldall" id="ewtFold" type="button" data-mode="close" aria-label="إغلاق الكل"><i class="ew-chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></i></button></div>`+(learn?'':`<div class="ewt-opts">
    <div class="ewt-grp"><b>عدد الأسئلة</b><div class="ewt-chips" data-g="n">${[5,10,15,20].map(n=>`<button class="ewt-chip${n===et.n?' on':''}" data-n="${n}">${ewN(n)}</button>`).join('')}</div></div>
    <div class="ewt-grp"><b>نوع الأسئلة</b><div class="ewt-chips" data-g="t">${ET_TYPES.map(([k,l])=>`<button class="ewt-chip${et.types.has(k)?' on':''}" data-t="${k}">${l}</button>`).join('')}</div></div>
  </div>`)+`
  <p class="ewt-help">${learn?'اختار الوحدات أو الدروس أو الكلمات اللي عايز تتعلمها وتحفظها':'اختار الوحدات أو الدروس أو الكلمات اللي عايز تختبره فيها'}</p>
  <button class="ewt-weak">الكلمات الضعيفة فقط</button>
  <div class="ewt-tree">${units.map(u=>`<section class="ew-unit ewt-unit" data-k="u${u.unit}"><div class="ew-utab ewt-pick" data-k="u${u.unit}" dir="${dir}"><span>${u.name}</span></div><div class="ew-ubody">`+u.lessons.map(l=>{
    const L=l.open&&EW.les[l.id], num=ar?ewN(l.lesson):l.lesson;
    return `<div class="ew-lrow${L?'':' solo'}"><button class="ew-lsq ewt-pick${L?'':' soon'}" data-k="l${l.id}" ${L?'':'disabled'}><b class="ew-lnum">${num}</b><span class="ew-lname" dir="${dir}">${lessonTitleHTML(l.name)||l.name}</span>${L?'':'<i>قريبًا</i>'}</button>`+
      (L?`<div class="ew-words">${L.vocab.map(v=>`<button class="ew-wsq ewt-pick" data-k="w${v.key}" aria-label="${v.word}"><span class="ew-wimg">${v.img?`<img src="${v.img}" alt=""${/\.png$/i.test(v.img)?' class="cut"':''}>`:''}</span><b dir="${dir}">${v.word}</b></button>`).join('')}</div>`:'')+`</div>`; }).join('')+`</div></section>`).join('')}</div>
  <div class="ewt-go"><button class="ewt-start pill green"><b class="ewt-lbl">${learn?'ابدأ التعلم':'ابدأ الاختبار'}</b><small class="ewt-sum"></small></button></div>`;
  body.classList.toggle('ewt-ar',ar);
  const tf=$('#ewtFold',body); tf.addEventListener('click',()=>{ blip(600); const c=tf.dataset.mode==='close'; $$('.ewt-unit',body).forEach(u=>u.classList.toggle('closed',c)); tf.dataset.mode=c?'open':'close'; tf.setAttribute('aria-label',c?'فتح الكل':'إغلاق الكل'); });
  ewtPaint();
}
// the words under a unit tab / lesson square / word square
const ewtWords=node=>{ const k=node.dataset.k;
  if(k[0]==='w') return [k.slice(1)];
  if(k[0]==='l') return $$('.ew-wsq',node.closest('.ew-lrow')).map(w=>w.dataset.k.slice(1));
  return $$('.ew-wsq',node.closest('.ew-unit')).map(w=>w.dataset.k.slice(1)); };
const ewtWeak=()=>$$('.ew-wsq',$('#ewTestBody')).map(w=>w.dataset.k.slice(1)).filter(key=>ewClass({key})==='weak');   // the weak words shown in the lists
function ewtPaint(){
  const body=$('#ewTestBody'), t=$('.ewt-start',body), n=et.sel.size;
  $$('.ewt-pick',body).forEach(nd=>{ if(nd.classList.contains('soon')) return; const all=ewtWords(nd), c=all.filter(k=>et.sel.has(k)).length;
    nd.classList.toggle('all',all.length>0&&c===all.length); nd.classList.toggle('some',c>0&&c<all.length); });
  const wk=ewtWeak(); $('.ewt-weak',body).classList.toggle('on',wk.length>0&&wk.every(k=>et.sel.has(k)));
  $('.ewt-sum',body).textContent=n?`${ewN(n)} كلمة مختارة`:'ما اخترتش كلمات'; t.disabled=!n||(et.mode!=='learn'&&!et.types.size);
}
$('#ewTestBody').addEventListener('click',e=>{
  const body=$('#ewTestBody'), nd=e.target.closest('.ewt-pick'), chip=e.target.closest('.ewt-chip');
  if(chip){ if(chip.dataset.n){ et.n=+chip.dataset.n; $$('[data-g="n"] .ewt-chip',body).forEach(c=>c.classList.toggle('on',c===chip)); } else { const k=chip.dataset.t; if(et.types.has(k)&&et.types.size>1) et.types.delete(k); else et.types.add(k); chip.classList.toggle('on',et.types.has(k)); ewtPaint(); } return; }
  if(e.target.closest('.ewt-weak')){ const wk=ewtWeak(), on=wk.length>0&&wk.every(k=>et.sel.has(k)); wk.forEach(k=>{ if(on) et.sel.delete(k); else et.sel.add(k); }); ewtPaint(); return; }   // marks every weak word in the lists (again = unmarks)
  if(e.target.closest('.ewt-start')){ ewtStart(); return; }
  if(!nd||nd.classList.contains('soon')) return; blip(600);
  const all=ewtWords(nd), full=all.length>0&&all.every(k=>et.sel.has(k)); all.forEach(k=>{ if(full) et.sel.delete(k); else et.sel.add(k); }); ewtPaint();
});
function ewtStart(){
  const pool=[]; Object.values(EW.les).forEach(L=>L.vocab.forEach(v=>{ if(et.sel.has(v.key)) pool.push(v); }));
  if(!pool.length) return;
  if(et.mode==='learn'){ ewEnter(ewVirtual('ew-learn','تعلّم الكلمات',pool),0); return; }
  const L=ewVirtual('ew-test','اختبار',pool,{tabs:[],ep:{pool,n:et.n,types:[...et.types]},epSrc:'test',startTab:'practice'});
  ewEnter(L,0);
}
$('#ewTestBtn').addEventListener('click',()=>{ blip(600); ewTestOpen(); });
$('#ewTestBack').addEventListener('click',()=>openMap());
;
/* ===== js/words-report.js ===== */
/* EASY WORDS — a simple report for the parent: the words known well, the words to review, the weak words, tests taken and the average of the answers.
   2026-11-16: it is a page INSIDE the account area (one tab per child) and opens at once: only the lessons the child has practised are loaded first (in a pool of 6 at a time,
   they were read one after the other before = the slowness); the rest of the lessons only fill in the "not asked yet" count in the background.
   "Learn my weak words" opens the usual words template (and practice) on those words only, whatever lesson they come from. */
// the child's own word statistics: the active child's are the live ones, the others are kept under es.kid.<id>.* (js/welcome.js KID_KEYS)
function ewKidStats(k){ const cur=kidNow(), pre=cur&&cur.id===k.id?'':`es.kid.${k.id}.`, rd=(n,d)=>{ try{ return JSON.parse(localStorage.getItem(pre+n)||'null')||d; }catch(e){ return d; } };
  return {stats:rd('ew.stats',{}),log:rd('ew.log',[])}; }
const ewKidCurr=k=>{ const c=k&&k.curr; return c?currEff(c):null; };
async function ewPool(ids,each){ let n=0; await Promise.all(Array.from({length:6},async()=>{ while(n<ids.length){ const id=ids[n++]; try{ const L=await ewLesson(id); if(L) each(L); }catch(e){} } })); }
// the lessons whose words count for this child: the open ones for the active child, the built ones for the others
function ewKidLessons(k){ const cur=kidNow(), same=cur&&cur.id===k.id, old=EW.curr; EW.curr=ewKidCurr(k);
  try{ return ewSubjects().flatMap(s=>ewUnits(s).flatMap(u=>u.lessons)).filter(l=>same?l.open:l.built&&l.st!=='soon'); }finally{ EW.curr=old; } }
const REP={kid:null,seq:0};
function ewReportOpen(id){ parentGate(()=>ewReportPage(id)); }
async function ewReportPage(id){
  const K=kids(); if(!K.length) return; const cur=kidNow(), k=K.find(x=>x.id===(id||REP.kid))||cur||K[0]; REP.kid=k.id; const seq=++REP.seq;
  let o=$('#repPage'); if(!o){ o=el('div','acctpage',''); o.id='repPage'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Report'); document.body.append(o); }
  const same=!!(cur&&cur.id===k.id), D=ewKidStats(k);
  o.innerHTML=`<div class="ac-top"><button class="rb ac-back rp-back" aria-label="Back">${ICON.back}</button><h2>تقرير الكلمات</h2></div><div class="ac-in">
    ${K.length>1?`<div class="rp-kids">${K.map(x=>`<button class="rp-kid${x.id===k.id?' on':''}" data-kid="${x.id}">${wlEsc(x.name)}</button>`).join('')}</div>`:`<h3 class="rp-one">${wlEsc(k.name)}</h3>`}
    <div class="rp-body"><p class="ewt-help">ثواني...</p></div></div>`;
  $('.rp-back',o).addEventListener('click',()=>o.hidden=true);
  $$('.rp-kid',o).forEach(b=>b.addEventListener('click',()=>ewReportPage(b.dataset.kid)));
  o.hidden=false;
  // 1) only the lessons that have statistics: the page is drawn from these at once
  const lids=[...new Set(Object.keys(D.stats).map(x=>x.split('|')[0]))], words=[];
  await ewPool(lids,L=>L.vocab.forEach(v=>words.push(v))); if(seq!==REP.seq) return;
  const by={good:[],review:[],weak:[]}, cls=v=>{ const s=D.stats[v.key||v.word]; if(!s||!s.a) return null; const last=s.l[s.l.length-1], two=s.l.slice(-2), r=s.c/s.a;
    if(last===0||r<.5) return 'weak'; if(two.length>=2&&two.every(x=>x===1)&&r>=.7) return 'good'; return 'review'; };
  words.forEach(v=>{ const c=cls(v); if(c) by[c].push(v); });
  const tests=D.log.filter(x=>x.src==='test').length, rounds=D.log.length, qn=D.log.reduce((a,x)=>a+x.n,0), qr=D.log.reduce((a,x)=>a+x.right,0);
  const chips=(l,max)=>{ max=max||60; return l.length?`<div class="ew-words rep">${l.slice(0,max).map(v=>`<span class="ew-wsq"><span class="ew-wimg">${v.img?`<img src="${v.img}" alt="" loading="lazy">`:''}</span><b dir="${v.lang==='ar'?'rtl':'ltr'}">${v.word}</b></span>`).join('')}</div>${l.length>max?`<p class="ewt-help">و ${ewN(l.length-max)} كلمة كمان</p>`:''}`:'<p class="ewt-help">—</p>'; };
  const sec=(c,title,l,extra)=>`<section class="ac-card rp-sec ${c}"><div class="ew-rhead"><h3>${title} <em>${ewN(l.length)}</em></h3>${extra||''}</div>${chips(l)}</section>`;
  const body=$('.rp-body',o);
  body.innerHTML=`<div class="ew-rsum rp-sum"><div><b>${ewN(rounds)}</b><span>تدريبات واختبارات</span></div><div><b>${ewN(tests)}</b><span>اختبارات</span></div><div><b>${qn?ewN(Math.round(qr*100/qn))+'٪':'—'}</b><span>معدل الإجابات الصح</span></div></div>`+
    sec('weak','كلمات ضعيفة',by.weak,same&&by.weak.length?'<button class="pill green ew-learnweak">اتعلم الكلمات الضعيفة</button>':'')+
    sec('review','محتاجة مراجعة',by.review)+sec('good','حافظها كويس',by.good)+
    `<section class="ac-card rp-sec new"><div class="ew-rhead"><h3>لسه ما اتسألتش <em class="rp-newn">…</em></h3></div></section>`;
  const b=$('.ew-learnweak',body); if(b) b.addEventListener('click',()=>{ o.hidden=true; const a=$('#acctPage'); if(a) a.hidden=true; const L=ewVirtual('ew-weak','الكلمات الضعيفة',by.weak); ewEnter(L,0); });
  // 2) the rest of the lessons, in the background: only the count and a few examples
  const seen=new Set(lids), rest=ewKidLessons(k).filter(l=>!seen.has(l.id)).map(l=>l.id), fresh=[];
  await ewPool(rest,L=>L.vocab.forEach(v=>fresh.push(v))); if(seq!==REP.seq) return;
  const nw=words.filter(v=>!cls(v)).concat(fresh), n=$('.rp-newn',body); if(n) n.textContent=ewN(nw.length);
  const sc=$('.rp-sec.new',body); if(sc) sc.insertAdjacentHTML('beforeend',chips(nw,24));
}
{ const b=$('#ewRepBtn'); if(b) b.addEventListener('click',()=>{ blip(600); ewReportOpen(); }); }
;
/* ===== js/words-popup.js ===== */
/* EASY WORDS — the ONE stars popup, shown when the words tab or a practice round ends (same popup, same component).
   A ribbon title (well done), two stars (words, practice) of this lesson, a ruler of all the stars earned out of all the stars of the curriculum
   (words + practice of every lesson), and the buttons: ONE arrow (words -> practice, practice -> words), again, map. Language of the title follows the subject. */
const EW_PI={
  prev:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  again:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>',
  map:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>'
};
// every lesson of the chosen curriculum, in order (all subjects): for the ruler
function ewAllLessons(){ const out=[]; ewSubjects().forEach(s=>ewUnits(s).forEach(u=>u.lessons.forEach(l=>out.push(l)))); return out; }
function ewPopup(kind,info){
  const L=LESSON, s=(L&&L.vocab&&L.vocab[0]&&ewSubjOf(L.vocab[0].lid||L.id))||SUBJECT, ar=!s||EW_SUBJ[s.id].lang==='ar', real=L&&!L.virtual;
  const st=real&&STARS[L.id]||{}, gotW=!!st.words, gotP=!!st.practice;
  let sw=gotW, sp=gotP; if(!real){ const r=info?info.right/info.n:1; sw=r>=.5; sp=r>=.9; }
  const all=ewAllLessons(), total=all.length*2; let earned=0; all.forEach(l=>{ const x=STARS[l.id]||{}; earned+=(x.words?1:0)+(x.practice?1:0); });
  const pct=total?Math.max(4,Math.round(earned*100/total)):0;
  const T=(a,e)=>ar?a:e, o=$('#ewDone'), pop=$('.popup',o);
  const line=kind==='practice'&&info?T(`جاوبت ${ewN(info.right)} من ${ewN(info.n)} صح من أول مرة`,`${info.right} of ${info.n} right the first time`):'';
  pop.dir=ar?'rtl':'ltr';
  pop.innerHTML=`<div class="ew-ribbon"><span>${T('أحسنت','Well done')}</span></div>
    <div class="ew-pstars"><div class="ew-ps${sw?' on':''}"><i>${STAR(sw)}</i><small>${T('كلمات','Words')}</small></div><div class="ew-ps${sp?' on':''}"><i>${STAR(sp)}</i><small>${T('تدريبات','Practice')}</small></div></div>
    ${line?`<p class="ew-ptxt">${line}</p>`:''}
    <div class="ew-bar" dir="ltr"><div class="ew-fill" style="width:${pct}%"></div><b>${real?`${earned}/${total}`:''}</b><span class="ew-bstar">${STAR(true)}</span></div>
    <div class="btns ew-pbtns" dir="${ar?'rtl':'ltr'}">
      <button class="pill blue again"><i class="bic">${ICON.restart}</i><span>${T('تاني','Again')}</span></button>
      <button class="pill yellow nav"><i class="bic" style="${ar?'transform:scaleX(-1)':''}">${ICON.next}</i><span>${T('التالي','Next')}</span></button>
      <button class="pill green map"><i class="bic">${ICON.map}</i><span>${T('الخريطة','Map')}</span></button>
    </div>`;
  const close=()=>{ o.hidden=true; };
  o.onclick=e=>{ if(e.target===o) close(); };   // tapping outside the card closes the pop-up (review item 1)
  $('.again',pop).onclick=()=>{ close(); if(kind==='words'){ vs.i=0; vTeach(); } else epStart(); };
  $('.map',pop).onclick=()=>{ close(); epHelpBtn&&epHelpBtn(null); openMap(); };
  // Next (same button as the curriculum app): words -> practice; practice -> the next lesson (the map when there is none)
  $('.nav',pop).onclick=()=>{ close(); epHelpBtn&&epHelpBtn(null); if(kind==='words'){ switchTab('practice'); return; }
    const A=ewAllLessons(), i=L?A.findIndex(x=>x.id===L.id):-1, m=i>=0?A[i+1]:null; if(m) ewOpenLesson(m.id); else openMap(); };
  o.hidden=false; spinRays(o); chime(2); confetti(110);
  if(anim){ G.from('.ew-ribbon',{scale:0,duration:.5,ease:'back.out(2.4)'}); G.from('.ew-ps i',{scale:0,rotation:-120,duration:.45,stagger:.18,delay:.2,ease:'back.out(2)'});
    G.from('.ew-fill',{width:0,duration:.8,delay:.5,ease:'power2.out'}); G.from('.ew-pbtns .pill',{scale:0,duration:.3,stagger:.07,delay:.7,ease:'back.out(2)'}); }
}
;
/* ===== js/words-start.js ===== */
/* EASY WORDS — start: load the data, then the first screen (curriculum picker the first time, then the subject icons). */
/* the stars popup (js/words-popup.js) replaces the curriculum app's level-up for both tabs. The curriculum is chosen the first time here; later it is changed in the account / student settings. */
levelUp=function(id,isNew){ ewPopup(tab==='practice'?'practice':'words'); };
async function ewStart(){
  busy(true);
  try{ await ewLoad(); }catch(e){ busy(false); message('أوبس!','التطبيق ما اتحملش. اتأكد من النت وجرب تاني.'); $('#msgOk').onclick=()=>location.reload(); return; }
  try{ await ESET_P; }catch(e){}   // the school permission (dashboard) decides the child's curriculum
  try{ const k=kidNow(); EW.curr=k&&k.curr?currEff(k.curr):EW.curr; }catch(e){}
  ewDefs(); await cssReady;
  if(document.fonts&&document.fonts.ready) await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,350))]);
  $('#ewWlLogo').innerHTML=ewIcon('app'); paintHud(); kidPaint(); busy(false);
  if(!kidNow()||!EW.curr||!ewChoices().some(c=>c.id===EW.curr)){ landingOrWelcome(); } else{ openSubjects(); setTimeout(termNotice,1500); }
  setTimeout(()=>{ document.documentElement.classList.remove('ldfirst'); document.documentElement.classList.add('ldlive'); try{ localStorage.setItem('es.seen','1'); }catch(e){} },400);   // from now on the logo + bar are for in-app waits only
}
ewStart();
esSwStart();   // keeps the app on the device (and the bell works): same file as the curriculum app
;
