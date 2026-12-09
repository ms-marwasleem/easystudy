/* THE APP ON THE DEVICE, WORKING WITH NO INTERNET — every request of the app passes here.   (rewritten 2026-11-28)
   1. The whole app is kept on the device: page, design, code, every lesson file, picture and sound. sync.sh writes files.json (every file with a short
      fingerprint) and version.json (the newest version). This file compares files.json with what the device already holds and downloads ONLY what is
      missing or changed, in stages: (a) page + design + code + lesson files (small, kept as one whole new version at once, never half old/half new),
      (b) pictures, (c) sounds (the big part), (d) the library's replaced pictures/sounds. Progress is saved, so an interrupted download goes on where it stopped.
   2. Opening: a kept file is answered AT ONCE, nothing waits for the network. The check for a newer version runs quietly in the background on every open,
      on every screen change (page message 'nav'), when the connection comes back (sync event) and, where the browser allows it, periodically while the app is closed.
      When the newer version is complete on the device, the page is told and shows it on the home screen (lib.js appNav) without any loading screen.
      iPhone/iPad Safari cannot run anything while the app is closed: there the update happens the moment the app is opened next, in the background.
   3. A request never fails with an error from here: kept file, else network, else a plain 504 answer (a page request falls back to the kept app page).
   A local copy (no version.json, e.g. a preview) is never served from the device first: it always downloads, the kept copy is only for no internet.
   Pictures from the library (Cloudflare Worker "easystudy-recorder", page pics.html): anything under data/ ending .png/.jpg/.webp is first looked up in the
   picture library, which keeps the pictures Ahmed replaced, each under the file it replaces or an alias. The list is kept on the device; nothing waits for it. */
const LIB = 'https://easystudy-recorder.marwasleem.workers.dev';
const WORDS = /easywords/i.test(self.location.hostname);   // the Easy Words site (its own Worker) shows its own name and icon in notifications
const SHELL = 'es-shell';   // the two start pages alone in a tiny cache: opening the app never searches the big file cache
const FILES = 'es-files', STAGE = 'es-stage', EXT = 'es-ext', PICS = 'es-pics', LIBC = 'es-lib';
const SCOPE = new URL(self.registration.scope).pathname;
const at_ = p => new URL(p, self.registration.scope).href;
const MEDIA = /\.(mp3|wav|ogg|m4a|png|jpe?g|webp|gif|svg|woff2?|ttf)$/i;
const HOME = WORDS ? 'words.html' : 'index.html';
// ---------- 0. the start pages (2026-12-06) ----------
// Why: on iPhone the home-screen app showed a WHITE page for ~3 s before the loading screen. WebKit reads the index of EVERY file kept in this site's Cache Storage the first time
// ANY cache is opened after the app starts (measured: 1k files 60 ms, 4k 160 ms, 8k 275 ms, 15k 450 ms on a fast PC; a phone is several times slower), and the page waited for that.
// So the two start pages are ALSO kept in IndexedDB (a separate small store, opened in a few ms whatever the size of the Cache Storage) and the opening page is answered from there:
// the loading screen paints at once; the big Cache Storage is opened later, behind the loading screen, by the page's own files.
const idb = () => new Promise((ok, no) => { const q = indexedDB.open('es-shell', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
async function shellPut(pg, r) {
  const buf = await r.clone().arrayBuffer(), ct = r.headers.get('content-type') || 'text/html; charset=utf-8', db = await idb();
  try { await new Promise((ok, no) => { const t = db.transaction('p', 'readwrite'); t.objectStore('p').put({ buf, ct }, pg); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); }
}
async function shellGet(pg) {
  const db = await idb();
  try { const v = await new Promise((ok, no) => { const q = db.transaction('p').objectStore('p').get(pg); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); return v && v.buf ? new Response(v.buf, { status: 200, headers: { 'Content-Type': v.ct } }) : null; } finally { db.close(); }
}
const PAGES = { '': HOME, 'index.html': 'index.html', 'index': 'index.html', 'words.html': 'words.html', 'words': 'words.html' };

// ---------- 1. keeping the app on the device ----------
let ver = null, verReady = null, st = { phase: 'idle', done: 0, total: 0 };   // ver = {v} of the copy kept on the device; null = local copy / nothing kept yet
async function meta(key, val) {
  const c = await caches.open('es-meta');
  if (val === undefined) { const r = await c.match(key); return r ? r.json() : null; }
  await c.put(key, new Response(JSON.stringify(val)));
}
const tell = m => self.clients.matchAll({ includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage(m))).catch(() => {});
function status(phase, done, total) { st = { phase, done, total }; tell({ type: 'es-sync', ...st }); }
function loadVer() { return verReady || (verReady = meta('app-ver').then(v => { ver = v; }).catch(() => {})); }
const norm = async r => (r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r);   // a page may not be answered with a redirect
async function latest() {   // the newest published version + its list of files (null on a local copy or without internet)
  const r = await fetch(at_('version.json'), { cache: 'no-store' }); if (!r.ok) return null;
  const v = await r.json(); if (!v || !v.v) return null;
  const f = await fetch(at_('files.json'), { cache: 'no-store' }); if (!f.ok) return null;
  const files = await f.json(); if (!files || typeof files !== 'object') return null;
  return { v: v.v, files };
}
// a .json answered with a web page (a missing file on the host) must never be kept: it would make a lesson fail to load for good
async function getFile(p) {
  const r = await norm(await fetch(at_(p), { cache: 'reload' }));
  if (!r.ok) throw new Error(p);
  if (/\.json$/i.test(p) && /text\/html/i.test(r.headers.get('content-type') || '')) throw new Error(p);
  return r;
}
async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const x = list[i++]; try { await fn(x); } catch (e) {} } })); }
let running = null, again = false, codeResolve = null;
const codeReady = new Promise(r => { codeResolve = r; });   // resolved when the app files (stage a) are in, or there is nothing to download
function sync() {   // one run at a time; safe to call as often as wanted
  if (running) { again = true; return running; }   // asked again during a run: one more run right after it (a newer version may have been published meanwhile)
  running = (async () => {
    await loadVer();
    if (!ver) await new Promise(r => setTimeout(r, 2500));   // nothing kept yet (first install / new design): the page's own files go first, the big download starts a moment later
    let nv = null; try { nv = await latest(); } catch (e) {}
    if (!nv) { status('idle', 0, 0); return; }   // no internet / local copy: nothing to do now
    const files = Object.fromEntries(Object.entries(nv.files).filter(([p]) => !/^splash\//.test(p))), have = (await meta('have')) || {};
    const code = Object.keys(files).filter(p => !MEDIA.test(p) && have[p] !== files[p]);
    const media = Object.keys(files).filter(p => MEDIA.test(p) && have[p] !== files[p]);
    const total = code.length + media.length; let done = 0;
    // (a) code + lessons + pages: downloaded into a waiting room, then moved in at once
    if (code.length) {
      status('app', 0, total);
      const sc = await caches.open(STAGE), sh = (await meta('stage')) || {};
      await pool(code.filter(p => sh[p] !== files[p]), 6, async p => { await sc.put(at_(p), await getFile(p)); sh[p] = files[p]; });
      await meta('stage', sh);
      if (code.some(p => sh[p] !== files[p])) { status('idle', 0, total); return; }   // something failed: the next run goes on from here
      const fc = await caches.open(FILES);
      for (const p of code) { const r = await sc.match(at_(p)); if (r) { await fc.put(at_(p), r); have[p] = files[p]; await sc.delete(at_(p)); } }
      for (const p of Object.keys(have)) if (!(p in files)) { await fc.delete(at_(p)); delete have[p]; }   // files that no longer exist
      try { const sh2 = await caches.open(SHELL); for (const pg of ['index.html', 'words.html']) { const r = await fc.match(at_(pg)); if (r) { await shellPut(pg, r.clone()).catch(() => {}); await sh2.put(at_(pg), r); } } } catch (e) {}
      await meta('stage', {}); await meta('have', have);
      ver = { v: nv.v }; await meta('app-ver', ver); done += code.length;
      tell({ type: 'es-updated', v: nv.v });
    } else if (!ver || ver.v !== nv.v) { ver = { v: nv.v }; await meta('app-ver', ver); }
    codeResolve();
    // (b) pictures, then (c) sounds: a sound/picture that changed is downloaded again, all others stay
    const fc = await caches.open(FILES);
    const order = p => (/\.mp3|\.wav|\.ogg|\.m4a/i.test(p) ? 1 : 0);
    media.sort((a, b) => order(a) - order(b) || (a < b ? -1 : 1));
    let since = 0;
    status('media', done, total);
    await pool(media, 5, async p => {
      await fc.put(at_(p), await norm(await getFile(p))); have[p] = files[p]; done++;
      if (++since >= 50) { since = 0; await meta('have', have); status('media', done, total); }
    });
    await meta('have', have);
    for (const p of Object.keys(have)) if (!(p in files)) { await fc.delete(at_(p)); delete have[p]; }
    await meta('have', have);
    // (d) what Ahmed replaced in the libraries (pictures + sounds): kept too, so they work with no internet
    status('library', done, total);
    try { await libKeep(); } catch (e) {}
    status('ready', total, total);
  })().catch(() => status('idle', 0, 0)).finally(() => { running = null; codeResolve(); if (again) { again = false; sync(); } });
  return running;
}
const FONTCSS = ['https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+Bhaijaan+2:wght@600;800&family=Chewy&family=Luckiest+Guy&family=Bubblegum+Sans&family=Gochi+Hand&family=Noto+Naskh+Arabic:wght@400;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+Bhaijaan+2:wght@500;600;800&family=Luckiest+Guy&family=Noto+Naskh+Arabic:wght@400;700&display=swap'];
async function fontsKeep() {   // the Google fonts of both apps (the page asks for them the same way): kept so the first offline open already has them
  for (const u of FONTCSS) {
    const c = await caches.open(EXT); let r = await c.match(u); if (!r) { r = await fetch(u); if (r.ok) await c.put(u, r.clone()); }
    const css = await r.clone().text();
    await pool([...new Set(css.match(/https:\/\/fonts\.gstatic\.com[^)'"\s]+/g) || [])], 4, async f => { if (!(await c.match(f))) { const x = await fetch(f); if (x.ok) await c.put(f, x); } });
  }
}
async function libKeep() {
  try { await fontsKeep(); } catch (e) {}
  await refresh(); const m = man || {};
  const pc = await caches.open(PICS);
  await pool(Object.entries(m).filter(([, x]) => x && !x.alias && x.ts), 4, async ([id, x]) => {
    const u = `${LIB}/pub/p/${id}?v=${x.ts}`; if (await pc.match(u)) return; const r = await fetch(u); if (r.ok) await pc.put(u, r);
  });
  const ac = await caches.open(LIBC);
  let act = null; try { const r = await fetch(LIB + '/pub/active', { cache: 'no-cache' }); if (r.ok) act = await r.json(); } catch (e) {}
  await pool(Object.entries(act || {}).filter(([, x]) => x && x.ts), 4, async ([id, x]) => {
    const u = `${LIB}/pub/a/${id}?v=${x.ts}`; if (await ac.match(u)) return; const r = await fetch(u); if (r.ok) await ac.put(u, r);
  });
}
// sound/picture lists and Range requests (an audio element asks for pieces): answered from the kept whole file
async function ranged(req, hit) {
  const h = req.headers.get('range'); if (!h || !hit || hit.status !== 200) return hit;
  const m = /bytes=(\d*)-(\d*)/.exec(h); if (!m) return hit;
  const b = await hit.clone().arrayBuffer(), n = b.byteLength;
  let s = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], e = m[1] === '' || m[2] === '' ? n - 1 : Math.min(+m[2], n - 1);
  if (s > e || s >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(s, e + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('content-type') || 'application/octet-stream', 'Content-Range': `bytes ${s}-${e}/${n}`, 'Content-Length': String(e - s + 1), 'Accept-Ranges': 'bytes' } });
}
const gone = () => new Response('', { status: 504, statusText: 'Offline' });   // never an error thrown out of this file
// a kept file at once; otherwise downloaded and kept. On a local copy: downloaded first, the kept one only when there is no internet
async function keep(name, req, key) {
  await loadVer();
  const c = await caches.open(name), k = key || (typeof req === 'string' ? req : req.url.split('#')[0].split('?')[0]);
  const hit = ver || name === EXT ? await c.match(k) : null;
  if (hit) return typeof req === 'string' ? hit : ranged(req, hit);
  try {
    const r = await norm(await fetch(req, name === EXT ? undefined : { cache: 'no-cache' }));
    const bad = r.ok && /\.json(\?|$)/i.test(new URL(k).pathname) && /text\/html/i.test(r.headers.get('content-type') || '');
    if (!bad && (r.ok || r.type === 'opaque')) c.put(k, r.clone()).catch(() => {});
    return r;
  } catch (e) { const h2 = await c.match(k); return h2 ? (typeof req === 'string' ? h2 : ranged(req, h2)) : gone(); }
}

// ---------- 2. pictures from the library ----------
let man = null, at = 0, pending = null;
const idOf = p => p.replace(/[\/:]/g, '~');
const EVERY = 60000;   // the list is asked for at most once a minute, and only after the child moved to another screen ('nav' message from the page)
async function stored() { try { return await meta('pics-man'); } catch (e) { return null; } }
function refresh() {   // one small request for the list of replaced pictures, in the background
  if (pending) return pending;
  pending = Promise.race([fetch(LIB + '/pub/pics', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }), new Promise((_, no) => setTimeout(no, 2500))])
    .then(m => { man = m; meta('pics-man', m).catch(() => {}); }).catch(() => { if (!man) man = {}; }).finally(() => { at = Date.now(); pending = null; });
  return pending;
}
async function sync_() {   // the saved list is used as is; no picture ever waits for the library
  if (!man) { const s = await stored(); if (s) { man = s; at = 0; } }
  if (!man) refresh();
}
async function pic(url) {   // picture bytes kept on the device per version; downloaded again only when its number changes
  const c = await caches.open(PICS), hit = await c.match(url); if (hit) return hit;
  const r = await fetch(url); if (r.ok) c.put(url, r.clone()).catch(() => {}); return r;
}
async function answer(req, path) {
  await sync_();
  let m = man && man[idOf(path)], p = path;
  if (m && m.alias) { p = m.alias; m = man[idOf(p)]; if (m && m.alias) m = null; }   // one step only
  if (m && !m.alias) {
    try { const r = await pic(`${LIB}/pub/p/${idOf(p)}?v=${m.ts}`); if (r.ok) return r; } catch (e) {}
  }
  if (p !== path) return keep(FILES, new Request(at_('data/' + p.split('/').map(encodeURIComponent).join('/'))));   // alias of a shipped picture
  return keep(FILES, req);
}

async function fresh(e) {   // answers 'new' (the newer app files are now on the device: the page reloads once) or 'same'
  const say = x => { try { if (e.ports[0]) e.ports[0].postMessage(x); } catch (_) {} };
  try {
    await loadVer(); if (!ver) return say('same');
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 2500);
    let v = null; try { const r = await fetch(at_('version.json'), { cache: 'no-store', signal: ac.signal }); if (r.ok) v = (await r.json()).v; } catch (_) {} clearTimeout(t);
    if (!v || v === ver.v) return say('same');
    sync().catch(() => {});
    for (let i = 0; i < 160; i++) { if (ver && ver.v === v) return say('new'); await new Promise(r => setTimeout(r, 150)); }   // at most ~24 s
  } catch (_) {}
  say('same');
}
self.addEventListener('message', e => {
  if (e.data === 'nav') { if (Date.now() - at > EVERY) refresh(); e.waitUntil(sync()); }   // child moved to another screen
  else if (e.data === 'sync') e.waitUntil(sync());
  else if (e.data === 'fresh') e.waitUntil(fresh(e));   // the page is still behind its loading screen: is there a newer version? then it is fetched NOW so the app opens once, already new
  else if (e.data === 'status') { if (e.source) e.source.postMessage({ type: 'es-sync', ...st }); }
  else if (e.data === 'update') e.waitUntil(sync().catch(() => {}).finally(() => { if (e.ports[0]) e.ports[0].postMessage('ok'); }));
});
self.addEventListener('periodicsync', e => e.waitUntil(sync()));   // browsers that allow it (Chrome/Edge/Android): while the app is closed
self.addEventListener('sync', e => e.waitUntil(sync()));           // the moment the connection comes back
// install: only the first screens' files (small) are waited for; the rest goes on in the background (sync)
self.addEventListener('install', e => { self.skipWaiting(); sync().catch(() => {}); e.waitUntil(Promise.race([codeReady, new Promise(r => setTimeout(r, 25000))])); });
// the old caches of the previous design of this file are dropped (the new ones hold the same files)
self.addEventListener('activate', e => e.waitUntil(Promise.all(['es-app', 'es-media'].map(n => caches.delete(n).catch(() => {}))).then(() => self.clients.claim()).then(() => { sync(); })));   // the download is NOT waited for here: fetch events do not start until activation ends
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {   // fonts and the animation library: same address = same file, kept for good
    if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname)) e.respondWith(keep(EXT, r).catch(gone));
    return;
  }
  if (!u.pathname.startsWith(SCOPE)) return;
  const rel = decodeURIComponent(u.pathname.slice(SCOPE.length));
  if (/^(version\.json|files\.json|media\.json|sw\.js)$/.test(rel)) return;   // always asked fresh
  if (/^admin(-words)?\.html$/.test(rel)) return;   // the dashboards are never answered from the kept copy (a copy kept once showed the OLD home-screen icon and page for good)
  if (/^api\//.test(rel)) return;   // server answers (settings, accounts, stats...) are never kept: a kept copy showed OLD dashboard settings after a save + refresh
  const m = /^data\/(.+\.(?:png|jpe?g|webp))$/i.exec(rel);
  if (m) { e.respondWith(answer(r, m[1]).catch(gone)); return; }
  if (r.mode === 'navigate') {
    const pg = PAGES[rel];
    // opening the app: the kept page shows at once; the newer-version check is asked for by the page (message 'fresh') while its loading screen shows
    e.respondWith((async () => {
      if (pg) { try { const q = await shellGet(pg); if (q) return q; } catch (e) {} }   // the kept start page at once from IndexedDB: nothing of the big Cache Storage is touched (see section 0)
      if (pg) { try { const sh3 = await caches.open(SHELL), h = await sh3.match(at_(pg)); if (h) { shellPut(pg, h.clone()).catch(() => {}); return h; } } catch (e) {} }   // older copy kept only in the small cache: answered, and moved to IndexedDB for the next opening
      let a = await keep(FILES, new Request(at_(pg || rel), { headers: r.headers }), at_(pg || rel));
      if (pg && ver && a.ok) { shellPut(pg, a).catch(() => {}); caches.open(SHELL).then(c => c.put(at_(pg), a.clone())).catch(() => {}); }   // first open after the update: kept for the next one
      if (!a.ok && pg && pg !== HOME) a = await keep(FILES, new Request(at_(HOME)), at_(HOME));   // no internet and this page not kept: the app page
      return a;
    })().catch(gone));
    return;
  }
  e.respondWith(keep(FILES, r).catch(gone));
});

// ---------- 3. notifications (2026-11-09): sent ONLY by hand from the admin page; the push carries no text, so the newest message is read from the server ----------
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = null;
  try { let ep = ''; try { const sb = await self.registration.pushManager.getSubscription(); ep = sb ? sb.endpoint : ''; } catch (e) {}   // this device's address: a notice for ONE parent (report resolved) is read first
    const s = await (await fetch(new URL('/api/push/latest', self.location.origin).href + (ep ? '?e=' + encodeURIComponent(ep) : ''), { cache: 'no-store' })).json(); m = s && s.msg; } catch (e) {}
  // a notification must always be shown (iOS drops the permission otherwise): if the text could not be read, a plain one
  await self.registration.showNotification((m && m.title) || (WORDS ? 'Easy Words' : 'EasyStudy'), { body: (m && m.body) || '', icon: at_(WORDS ? 'words-icons/icon-192.png' : 'icon-192.png'), badge: at_(WORDS ? 'words-icons/icon-192.png' : 'icon-192.png'), data: { url: (m && m.url) || '' }, tag: 'es-msg', ...(m && m.img ? { image: new URL(m.img, self.location.origin).href } : {}) });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  // an internal link: app closed -> opens straight on the link; app open -> focused and told to go to the link (no reload); if it does not answer, the window is sent there
  const ours = to.startsWith(self.registration.scope);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async cs => {
    const c = cs.find(w => w.url.startsWith(self.registration.scope));
    if (!c) return self.clients.openWindow(to);
    let w = c; try { w = (await c.focus()) || c; } catch (x) {}
    if (!ours) return self.clients.openWindow(to);
    const ok = await new Promise(res => { try { const ch = new MessageChannel(); ch.port1.onmessage = () => res(true); w.postMessage({ type: 'es-go', url: to }, [ch.port2]); setTimeout(() => res(false), 900); } catch (x) { res(false); } });
    if (!ok && w.navigate) return w.navigate(to).catch(() => {});
  }));
});
