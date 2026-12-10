/* Sign-in for the libraries (sounds ar/en, pictures). The page shows NOTHING but the username + password boxes until the server accepts them;
   after that the page gets {me:{user,admin,libs,modes}} and a token kept in this browser. Editors never see another library or admin tools. */
(function(){
 const KEY='lib.token';
 const LA=window.LA={token:'',me:null};
 try{ LA.token=localStorage.getItem(KEY)||''; }catch(e){}
 const css=document.createElement('style'); css.textContent='html.lock body>*:not(#lgate){display:none!important}#lgate{position:fixed;inset:0;background:var(--bg,#fff);display:flex;align-items:center;justify-content:center;z-index:99999}#lgate form{display:flex;flex-direction:column;gap:10px;width:min(320px,86vw)}#lgate input{font:inherit;font-size:18px;padding:10px 12px;border:1px solid #c9d2dc;border-radius:8px;background:#fff;color:#1b2530;direction:ltr;text-align:left}#lgate button{font:inherit;font-size:18px;padding:10px;border:0;border-radius:8px;background:#FF7A12;color:#2E1B0C;font-weight:700;cursor:pointer}#lout{position:fixed;left:10px;bottom:10px;z-index:9000;font:inherit;font-size:15px;font-weight:700;padding:8px 14px;border:0;border-radius:20px;background:#FF7A12;color:#2E1B0C;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}#lgate .e{color:#c0392b;font-size:15px;min-height:1.4em;text-align:center;direction:rtl}';
 document.head.appendChild(css);
 LA.api=async(method,path,body,raw)=>{
  const h={'x-token':LA.token}; if(raw) h['content-type']=raw; else if(body) h['content-type']='application/json';
  const r=await fetch(path,{method,headers:h,body:raw?body:(body?JSON.stringify(body):undefined)});
  if(r.status===401){ LA.out(); throw new Error('auth'); }
  return r;
 };
 LA.logout=async()=>{ try{ if(LA.token) await fetch('/api/logout',{method:'POST',headers:{'x-token':LA.token}}); }catch(e){} LA.out(); };
 LA.out=()=>{ try{ localStorage.removeItem(KEY); }catch(e){} LA.token=''; LA.me=null; show(''); };
 // ONE shared sign-out button for every library page (sounds ar/en, pictures): added here, never per page; hidden by the lock while signed out
 function btn(){ if(document.getElementById('lout')||!document.body) return; const b=document.createElement('button'); b.id='lout'; b.type='button'; b.textContent='تسجيل الخروج'; b.onclick=()=>LA.logout(); document.body.appendChild(b); }
 let g=null, ready=null;
 function show(msg){
  document.documentElement.classList.add('lock');
  if(!g){ g=document.createElement('div'); g.id='lgate'; g.innerHTML='<form autocomplete="on"><input id="lu" name="username" placeholder="username" autocomplete="username" autocapitalize="none" spellcheck="false"><input id="lp" name="password" type="password" placeholder="password" autocomplete="current-password"><button>→</button><div class="e"></div></form>'; document.body.appendChild(g);
   g.querySelector('form').onsubmit=async ev=>{ ev.preventDefault(); const e=g.querySelector('.e'), u=g.querySelector('#lu').value.trim(), p=g.querySelector('#lp').value; if(!p) return; e.textContent='';
    try{ const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({user:u,pw:p,lib:document.body.dataset.lib||'pics'})}); let d={}; try{ d=await r.json(); }catch(z){}
     if(!r.ok||!d.token){ e.textContent='✗ '+(d.error==='lib'?'هذه المكتبة غير مسموحة لهذا الحساب':d.error==='auth'?'اسم المستخدم أو كلمة السر غير صحيحة':(d.error==='server'||r.status>=500)?'مشكلة في الخادم، حاولي بعد قليل':'تعذر تسجيل الدخول'); return; } LA.token=d.token; try{ localStorage.setItem(KEY,d.token); }catch(x){} LA.me=d; g.remove(); g=null; document.documentElement.classList.remove('lock'); btn(); ready&&ready(d); }
    catch(x){ e.textContent='✗ مشكلة في الاتصال بالإنترنت'; } }; }
 g.querySelector('.e').textContent=msg||'';
 }
 // LA.start(cb): cb(me) runs once signed in (also after a later sign-in)
 LA.start=async cb=>{ ready=cb; document.documentElement.classList.add('lock');
  if(LA.token){ try{ const r=await fetch('/api/me',{headers:{'x-token':LA.token}}); if(r.ok){ LA.me=await r.json(); document.documentElement.classList.remove('lock'); btn(); return cb(LA.me); } }catch(e){} }
  show(''); };
})();
