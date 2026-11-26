/* Sign-in for the libraries (sounds ar/en, pictures). The page shows NOTHING but the username + password boxes until the server accepts them;
   after that the page gets {me:{user,admin,libs,modes}} and a token kept in this browser. Editors never see another library or admin tools. */
(function(){
 const KEY='lib.token';
 const LA=window.LA={token:'',me:null};
 try{ LA.token=localStorage.getItem(KEY)||''; }catch(e){}
 const css=document.createElement('style'); css.textContent='html.lock body>*:not(#lgate){display:none!important}#lgate{position:fixed;inset:0;background:var(--bg,#fff);display:flex;align-items:center;justify-content:center;z-index:99999}#lgate form{display:flex;flex-direction:column;gap:10px;width:min(320px,86vw)}#lgate input{font:inherit;font-size:18px;padding:10px 12px;border:1px solid #c9d2dc;border-radius:8px;background:#fff;color:#1b2530;direction:ltr;text-align:left}#lgate button{font:inherit;font-size:18px;padding:10px;border:0;border-radius:8px;background:#1f6fd1;color:#fff;cursor:pointer}#lgate .e{color:#c0392b;font-size:15px;min-height:1.4em;text-align:center}';
 document.head.appendChild(css);
 LA.api=async(method,path,body,raw)=>{
  const h={'x-token':LA.token}; if(raw) h['content-type']=raw; else if(body) h['content-type']='application/json';
  const r=await fetch(path,{method,headers:h,body:raw?body:(body?JSON.stringify(body):undefined)});
  if(r.status===401){ LA.out(); throw new Error('auth'); }
  return r;
 };
 LA.out=()=>{ try{ localStorage.removeItem(KEY); }catch(e){} LA.token=''; LA.me=null; show(''); };
 let g=null, ready=null;
 function show(msg){
  document.documentElement.classList.add('lock');
  if(!g){ g=document.createElement('div'); g.id='lgate'; g.innerHTML='<form autocomplete="on"><input id="lu" name="username" placeholder="username" autocomplete="username" autocapitalize="none" spellcheck="false"><input id="lp" name="password" type="password" placeholder="password" autocomplete="current-password"><button>→</button><div class="e"></div></form>'; document.body.appendChild(g);
   g.querySelector('form').onsubmit=async ev=>{ ev.preventDefault(); const e=g.querySelector('.e'), u=g.querySelector('#lu').value.trim(), p=g.querySelector('#lp').value; if(!u||!p) return; e.textContent='';
    try{ const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({user:u,pw:p})}); const d=await r.json();
     if(!r.ok||!d.token){ e.textContent='✗'; return; } LA.token=d.token; try{ localStorage.setItem(KEY,d.token); }catch(x){} LA.me=d; g.remove(); g=null; document.documentElement.classList.remove('lock'); ready&&ready(d); }
    catch(x){ e.textContent='✗'; } }; }
  g.querySelector('.e').textContent=msg||'';
 }
 // LA.start(cb): cb(me) runs once signed in (also after a later sign-in)
 LA.start=async cb=>{ ready=cb; document.documentElement.classList.add('lock');
  if(LA.token){ try{ const r=await fetch('/api/me',{headers:{'x-token':LA.token}}); if(r.ok){ LA.me=await r.json(); document.documentElement.classList.remove('lock'); return cb(LA.me); } }catch(e){} }
  show(''); };
})();
