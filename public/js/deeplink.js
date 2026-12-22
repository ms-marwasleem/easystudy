/* DEEP LINK (2026-11-09, Ahmed): an address ending in ?go=<subject>[/<place>[/<tab>]] opens that place inside the app. Used by the notification link
   (admin.html -> الإشعارات builds it from lists), and works from any shared link. place = a lesson folder (u1l3) | a unit (unit-5, opens that subject's map)
   | an exam paper (x-<exam id>, a lesson's or a unit's). tab = read | words | quiz | booklet | workbook | grammar.
   Safe by design: a place that does not exist, is not built yet, or is locked / "soon" just opens the subject's map; no child profile yet = normal first launch. */
function deepGo(g){   // g = the ?go= text when a tap on a notification arrives while the app is open (js/push.js); no argument = read it from the address (a fresh start)
  let go=g||''; if(!go){ try{ go=new URLSearchParams(location.search).get('go')||''; }catch(e){} }
  if(!go) return;
  try{ const u=new URL(location.href); u.searchParams.delete('go'); history.replaceState(null,'',u.pathname+(u.search||'')+u.hash); }catch(e){}   // a reload does not repeat it
  // app places that are not a subject (2026-12-22): @notifications | @subscription | @invite | @account (the notification link picker, admin.html)
  if(go.charAt(0)==='@'){ const f={'@notifications':()=>typeof notifsPage==='function'&&notifsPage(),'@subscription':()=>typeof subsOpen==='function'&&subsOpen(),'@invite':()=>typeof invitePage==='function'&&invitePage(),'@account':()=>typeof profilePage==='function'&&profilePage()}[go.split('/')[0]];
    if(f&&kidNow()) try{ f(); }catch(e){} return; }
  const [sid,place,tabName,pg]=go.split('/'), s=COURSE.subjects.find(x=>x.id===sid&&x.open&&x.lessons);
  if(!s||!kidNow()) return;
  SUBJECT=s;
  needRest(async()=>{
    const m=place&&s.lessons.find(l=>l.folder===place&&l.file);
    if(m){
      if(accessOf(m,!!m.file,'l:'+m.id).st!=='open') return openMap();
      if(tabName&&['read','words','quiz','booklet','workbook','grammar'].includes(tabName)) return bookOpen(m,tabName,/^p\d+$/.test(pg||'')?+pg.slice(1):undefined);   // /p<n> = the book page of a reported question
      return openLesson(m);
    }
    const xm=/^x-([\w-]+)$/.exec(place||'');
    if(xm){
      const lm=s.lessons.find(l=>(l.exams||[]).some(e=>e.id===xm[1]));
      if(lm){ const ex=lm.exams.find(e=>e.id===xm[1]); return openExam(lm,ex); }
      const un=(s.units||[]).find(u=>(u.exams||[]).some(e=>e.id===xm[1]));
      if(un){ const ex=un.exams.find(e=>e.id===xm[1]); return openExam({unit:un.unit,folder:'t'+un.unit,id:s.id+':t'+un.unit,exams:un.exams,tabs:[]},ex); }
    }
    openMap();
  });
}
