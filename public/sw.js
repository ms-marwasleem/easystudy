/* THE APP ON THE DEVICE, WORKING WITH NO INTERNET — every request of the app passes here.   (rewritten 2026-11-28)
   1. The whole app is kept on the device: page, design, code, every lesson file, picture and sound. sync.sh writes files2.json (every file with a short
      fingerprint) and version.json (the newest version). This file compares files2.json with what the device already holds and downloads ONLY what is
      missing or changed, in stages: (a) page + design + code + lesson files (small, kept as one whole new version at once, never half old/half new),
      (b) pictures, (c) sounds (the big part), (d) the library's replaced pictures/sounds. Progress is saved, so an interrupted download goes on where it stopped.
   (2026-12-17, Easy Words) On the Easy Words site a subject's files are only subject.json, lesson.json and what the words point at: questions, exams, stories and question sounds (flag 4th value 1 in files2.json, made by tools/make-manifest.py) are not downloaded.
   (2026-12-17) Sounds, pictures and fonts are kept in IndexedDB ('es-data'), only the app files in Cache Storage; only the files of the subjects the children on this device use
      are downloaded (files2.json + tools/offline-groups.json; the page tells this file with the message {type:'need',list:[subjects]}); the check for a newer version is ONE tiny request
      (version.json) and the big list is read only when the version or the subjects changed. The page shows the percentage from the 'es-sync' messages (bytes done / bytes total).
   2. Opening: a kept file is answered AT ONCE, nothing waits for the network. The check for a newer version runs quietly in the background on every open,
      on every screen change (page message 'nav'), when the connection comes back (sync event) and, where the browser allows it, periodically while the app is closed.
      When the newer version is complete on the device, the page is told and shows it on the home screen (lib.js appNav) without any loading screen.
      iPhone/iPad Safari cannot run anything while the app is closed: there the update happens the moment the app is opened next, in the background.
   3. A request never fails with an error from here: kept file, else network, else a plain 504 answer (a page request falls back to the kept app page).
   A local copy (no version.json, e.g. a preview) is never served from the device first: it always downloads, the kept copy is only for no internet.
   Pictures (2026-12-16): always the file shipped with the app, kept like every other file; the Worker's list of replaced pictures is no longer asked for.
   Only the Worker's replaced SOUNDS (and the fonts) are still kept by libKeep. */
const LIB = 'https://easystudy-recorder.marwasleem.workers.dev';
const WORDS = /easywords/i.test(self.location.hostname);   // the Easy Words site (its own Worker) shows its own name and icon in notifications
const SHELL = 'es-shell';   // the two start pages alone in a tiny cache: opening the app never searches the big file cache
const FILES = 'es-files', STAGE = 'es-stage', EXT = 'es-ext', LIBC = 'es-lib';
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
const PAGES = { '': HOME, 'index.html': 'index.html', 'index': 'index.html', 'words.html': 'words.html', 'words': 'words.html', 'rot.html': 'rot.html', 'rot-words.html': 'rot-words.html' };

// ---------- 0b. sounds, pictures and the keeping-book in IndexedDB (2026-12-17, Ahmed) ----------
// Why: every sound/picture used to sit in Cache Storage (17k entries) and WebKit reads the index of ALL of them whenever any cache is opened. Now only the app files (about 700) stay in
// Cache Storage; the media (path -> bytes) and the list of what is kept live in one IndexedDB: 'm' media, 'h' path -> fingerprint of what is kept, 'k' small settings.
let dbp = null;
const data = () => dbp || (dbp = new Promise((ok, no) => {
  const q = indexedDB.open('es-data', 1);
  q.onupgradeneeded = () => { for (const n of ['m', 'h', 'k']) q.result.createObjectStore(n); };
  q.onsuccess = () => { const d = q.result; d.onclose = d.onversionchange = () => { dbp = null; try { d.close(); } catch (e) {} }; ok(d); };
  q.onerror = () => { dbp = null; no(q.error); };
}));
const tx = (names, mode, fn) => data().then(d => new Promise((ok, no) => { const t = d.transaction(names, mode); let r; try { r = fn(...[].concat(names).map(n => t.objectStore(n))); } catch (e) { return no(e); } t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }));
const mGet = p => tx('m', 'readonly', s => s.get(p));
const mPut = (p, b, t, h) => tx(['m', 'h'], 'readwrite', (m, hh) => { m.put({ b, t }, p); if (h) hh.put(h, p); });
const mPutMany = list => tx(['m', 'h'], 'readwrite', (m, hh) => { for (const [p, b, t, h] of list) { m.put({ b, t }, p); hh.put(h, p); } });   // one transaction for many files (one per file was the slow part on iPhone)
const hAll = () => data().then(d => new Promise((ok, no) => { const o = {}, q = d.transaction('h').objectStore('h').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { o[c.key] = c.value; c.continue(); } else ok(o); }; q.onerror = () => no(q.error); }));
const hSet = (list, del) => tx('h', 'readwrite', s => { for (const [p, h] of list) s.put(h, p); for (const p of del || []) s.delete(p); });
const mDrop = paths => tx(['m', 'h'], 'readwrite', (m, hh) => { for (const p of paths) { m.delete(p); hh.delete(p); } });

// ---------- 1. keeping the app on the device ----------
let ver = null, verReady = null, st = { phase: 'idle', done: 0, total: 0 };   // ver = {v} of the copy kept on the device; null = local copy / nothing kept yet
async function meta(key, val) { if (val === undefined) { const v = await tx('k', 'readonly', s => s.get(key)); return v === undefined ? null : v; } await tx('k', 'readwrite', s => s.put(val, key)); }
const tell = m => self.clients.matchAll({ includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage(m))).catch(() => {});
function status(phase, done, total) { st = { phase, done, total }; tell({ type: 'es-sync', ...st }); }   // done / total are BYTES (the page shows a percentage)
function loadVer() { return verReady || (verReady = meta('app-ver').then(v => { ver = v; }).catch(() => {})); }
const norm = async r => (r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r);   // a page may not be answered with a redirect
// the subjects the children on this device use (told by the page: message {need:[...]}); the device keeps the core files + those subjects' files, nothing else
async function needSet() { return new Set((await meta('need')) || []); }
const sig = (v, need) => v + '|' + [...need].sort().join(',');
// one tiny request first: same version AND every file this device needs already kept = nothing else is asked for (no big list, no library calls)
async function latest(need) {
  const r = await fetch(at_('version.json'), { cache: 'no-store' }); if (!r.ok) return null;
  const v = await r.json(); if (!v || !v.v) return null;
  if ((await meta('ok-sig')) === sig(v.v, need)) return { v: v.v, same: true };
  const f = await fetch(at_('files2.json'), { cache: 'no-store' }); if (!f.ok) return null;
  const files = (await f.json()).f; if (!files || typeof files !== 'object') return null;
  return { v: v.v, files };
}
// a .json answered with a web page (a missing file on the host) must never be kept: it would make a lesson fail to load for good
async function getFile(p) {
  const r = await norm(await fetch(at_(p), { cache: 'reload' }));
  if (!r.ok) throw new Error(p);
  if (/\.json$/i.test(p) && /text\/html/i.test(r.headers.get('content-type') || '')) throw new Error(p);
  return r;
}
async function pool(list, n, fn, halt) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length && !(halt && halt())) { const x = list[i++]; try { await fn(x); } catch (e) {} } })); }
let running = null, again = false, codeResolve = null, lastRun = 0;
const codeReady = new Promise(r => { codeResolve = r; });   // resolved when the app files (stage a) are in, or there is nothing to download
function sync() {   // one run at a time; safe to call as often as wanted
  if (running) { again = true; return running; }   // asked again during a run: one more run right after it (a newer version may have been published meanwhile)
  running = (async () => {
    await loadVer(); lastRun = Date.now();
    if (!ver) await new Promise(r => setTimeout(r, 2500));   // nothing kept yet (first install / new design): the page's own files go first, the big download starts a moment later
    if (!ver && (await meta('need')) === null) for (let i = 0; i < 14; i++) { await new Promise(r => setTimeout(r, 500)); if ((await meta('need')) !== null) break; }   // first install: wait a moment until the page says which subjects (one download, one percentage)
    const need = await needSet();
    let nv = null; try { nv = await latest(need); } catch (e) {}
    if (!nv) { status('wait', 0, 0); return; }   // no internet / local copy: nothing to do now
    if (nv.same) { status('ready', 1, 1); return; }
    // the newest list is the only list: everything older is dropped, so several updates in a row = one jump to the newest
    const all = nv.files, have = await hAll();
    const wanted = p => { const e = all[p], g = e[2]; return (!g || need.has(g)) && !(WORDS && e[3]); };   // Easy Words: files only the lessons/questions of Easy Study use (4th value 1) are not kept (2026-12-17)
    const files = Object.fromEntries(Object.keys(all).filter(wanted).map(p => [p, all[p][0]]));
    const code = Object.keys(files).filter(p => !MEDIA.test(p) && have[p] !== files[p]);
    const media = Object.keys(files).filter(p => MEDIA.test(p) && have[p] !== files[p]);
    const size = p => all[p][1] || 0;
    // the bar counts ALL the files this device needs, those already kept included: after the app was closed half way it goes on from where it was, not from 0
    const total = Object.keys(files).reduce((a, p) => a + size(p), 0); let done = Object.keys(files).filter(p => have[p] === files[p]).reduce((a, p) => a + size(p), 0);
    // (a) code + lessons + pages: downloaded into a waiting room, then moved in at once
    if (code.length) {
      status('app', 0, total);
      const sc = await caches.open(STAGE), sh = (await meta('stage')) || {};
      for (const p of code) if (sh[p] === files[p]) done += size(p);   // already in the waiting room from an earlier run
      await pool(code.filter(p => sh[p] !== files[p]), 8, async p => { await sc.put(at_(p), await getFile(p)); sh[p] = files[p]; done += size(p); status('app', done, total); });
      await meta('stage', sh);
      if (code.some(p => sh[p] !== files[p])) { status('wait', done, total); return; }   // something failed: the next run goes on from here
      const fc = await caches.open(FILES), put = [];
      for (const p of code) { const r = await sc.match(at_(p)); if (r) { await fc.put(at_(p), r); put.push([p, files[p]]); await sc.delete(at_(p)); } }
      const gone_ = Object.keys(have).filter(p => !(p in all) && !MEDIA.test(p));   // app files that no longer exist
      for (const p of gone_) await fc.delete(at_(p));
      await hSet(put, gone_);
      try { const sh2 = await caches.open(SHELL); for (const pg of ['index.html', 'words.html', 'rot.html', 'rot-words.html']) { const r = await fc.match(at_(pg)); if (r) { await shellPut(pg, r.clone()).catch(() => {}); await sh2.put(at_(pg), r); } } } catch (e) {}
      await meta('stage', {});
      ver = { v: nv.v }; await meta('app-ver', ver);
      tell({ type: 'es-updated', v: nv.v });
    } else if (!ver || ver.v !== nv.v) { ver = { v: nv.v }; await meta('app-ver', ver); }
    codeResolve();
    // (b) pictures, then (c) sounds: a sound/picture that changed is downloaded again, all others stay
    // the first child's subject first (the page sends it first), pictures before sounds inside each subject; core files (everyone needs them) before all
    const prio = [...need], rank = p => { const g = all[p][2]; return g ? 1 + Math.max(0, prio.indexOf(g)) : 0; };
    const order = p => (/\.mp3|\.wav|\.ogg|\.m4a/i.test(p) ? 1 : 0);
    media.sort((a, b) => rank(a) - rank(b) || order(a) - order(b) || (a < b ? -1 : 1));
    status('media', done, total);
    let failed = 0, bad = 0, lastTell = 0, buf = [], bufBytes = 0, wr = Promise.resolve();
    const flush = () => { const b = buf; buf = []; bufBytes = 0; if (b.length) wr = wr.then(() => mPutMany(b)).catch(() => { failed += b.length; }); return wr; };
    await pool(media, 10, async p => {
      try { const r = await norm(await getFile(p)); buf.push([p, await r.arrayBuffer(), r.headers.get('content-type') || '', files[p]]); bad = 0; }
      catch (e) { failed++; bad++; throw e; }
      const n = size(p); done += n; bufBytes += n; if (buf.length >= 60 || bufBytes >= 3e6) flush();
      if (Date.now() - lastTell > 300) { lastTell = Date.now(); status('media', done, total); }
    }, () => bad >= 8);   // 8 failures in a row = no connection: stop at once (what is kept stays kept); the next run goes on from here
    await flush();
    // what is no longer wanted (removed from the app, or a subject nobody on this device uses any more) is dropped from the device, only after the new files are in
    if (!failed) {
      const have2 = await hAll(), drop = Object.keys(have2).filter(p => MEDIA.test(p) && !(p in files));
      if (drop.length) await mDrop(drop);
      const dropC = Object.keys(have2).filter(p => !MEDIA.test(p) && p in all && !wanted(p));   // app files of a subject nobody on this device uses any more
      if (dropC.length) { const fc2 = await caches.open(FILES); for (const p of dropC) await fc2.delete(at_(p)); await hSet([], dropC); }
    }
    // (d) what Ahmed replaced in the library (sounds + fonts): kept too, so they work with no internet
    status('library', done, total);
    try { await libKeep(); } catch (e) {}
    if (!failed) { await meta('ok-sig', sig(nv.v, need)); await oldCaches(); status('ready', total, total); } else status('wait', done, total);
  })().catch(() => status('idle', 0, 0)).finally(() => { running = null; codeResolve(); if (again) { again = false; sync(); } });
  return running;
}
// the old big caches of earlier versions of this file (sounds/pictures used to live in 'es-files'): dropped once the new store is complete
async function oldCaches() {
  try { for (const n of ['es-meta', 'es-pics']) await caches.delete(n); if (!(await meta('old-media-gone'))) { const fc = await caches.open(FILES); for (const k of await fc.keys()) if (MEDIA.test(new URL(k.url).pathname)) await fc.delete(k); await meta('old-media-gone', 1); } } catch (e) {}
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
// a kept app file at once; otherwise downloaded and kept. On a local copy: downloaded first, the kept one only when there is no internet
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
// a sound / picture / font: from the IndexedDB store at once (no Cache Storage is opened); not kept yet = from the network, and kept for the next time
async function media(req, rel) {
  await loadVer();
  if (ver) { try { const h = await mGet(rel); if (h) return ranged(req, new Response(h.b, { status: 200, headers: { 'Content-Type': h.t || 'application/octet-stream' } })); } catch (e) {} }
  try {
    const r = await norm(await fetch(req, { cache: 'no-cache' }));
    if (ver && r.ok && r.status === 200 && !req.headers.get('range')) { const c = r.clone(); c.arrayBuffer().then(b => mPut(rel, b, c.headers.get('content-type') || '')).catch(() => {}); }
    return r;
  } catch (e) { return gone(); }
}

// ---------- 2. pictures: no library lookup any more (2026-12-16, Ahmed) — every picture is the file shipped with the app (data/pics, kept on the device like any file) ----------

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
  if (e.data === 'nav') { if (Date.now() - lastRun > 600000) e.waitUntil(sync()); }   // child moved to another screen: a quick look for a newer version at most every 10 minutes
  else if (e.data === 'sync') e.waitUntil(sync());
  else if (e.data && e.data.type === 'need') e.waitUntil((async () => {   // the page says which subjects the children on this device use (also when the curriculum is changed in the settings)
    const list = [...new Set((e.data.list || []).filter(x => typeof x === 'string'))], old = (await meta('need')) || [];   // list keeps the page's order = the order of download
    await meta('need', list);
    if ([...list].sort().join() !== [...old].sort().join()) await sync().catch(() => {});
    else if (!running && st.phase !== 'ready') await sync().catch(() => {});
  })());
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
  if (/^(version\.json|files2?\.json|media\.json|sw\.js)$/.test(rel)) return;   // always asked fresh
  if (/^admin(-words)?\.html$/.test(rel)) return;   // the dashboards are never answered from the kept copy (a copy kept once showed the OLD home-screen icon and page for good)
  if (/^api\//.test(rel)) return;   // server answers (settings, accounts, stats...) are never kept: a kept copy showed OLD dashboard settings after a save + refresh
  if (r.mode !== 'navigate' && MEDIA.test(rel)) { e.respondWith(media(r, rel).catch(gone)); return; }   // sounds, pictures, fonts: IndexedDB (section 0b)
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
  try { if (self.navigator.setAppBadge) await self.navigator.setAppBadge(1); } catch (e) {}   // the red dot on the app icon (cleared when the app is opened: js/push.js)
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
