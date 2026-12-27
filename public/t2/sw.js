/* بيقدم ملفات الترم التاني من IndexedDB لما التطبيق متثبت. التنزيل والتحديث في src/app/offline.ts. نطاقه /t2/ بس فما بيلمسش الترم الأول. */
const BASE = new URL(self.registration.scope).pathname;
let db = null;
const open = () => (db ??= new Promise((ok, no) => { const q = indexedDB.open('t2', 1); q.onupgradeneeded = () => { for (const t of ['shell', 'media', 'state']) q.result.createObjectStore(t); }; q.onsuccess = () => { q.result.onclose = () => (db = null); ok(q.result); }; q.onerror = () => { db = null; no(q.error); }; }));
const read = async (table, key) => { const d = await open(); return new Promise((ok, no) => { const q = d.transaction(table).objectStore(table).get(key); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
/* الآيفون بيطلب الصوت بالأجزاء */
function answer(f, req) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? ''), size = f.body.byteLength, headers = { 'content-type': f.type, 'accept-ranges': 'bytes' };
  if (!m || (!m[1] && !m[2])) return new Response(f.body, { headers });
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), to = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1; if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  return new Response(f.body.slice(from, to + 1), { status: 206, headers: { ...headers, 'content-range': `bytes ${from}-${to}/${size}` } });
}
async function serve(req, url) {
  try {
    if (req.mode === 'navigate') { const r = await read('state', 'release'), page = r && (await read('shell', `page:${r.v}`)); if (page) return answer(page, req); }
    else { const f = (await read('shell', url)) ?? (await read('media', url)); if (f) return answer(f, req); }
  } catch { /* التخزين مقفول: من الشبكة */ }
  return fetch(req);
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return; const mine = u.origin === location.origin, key = mine ? u.pathname + (u.pathname.startsWith(BASE) ? '' : u.search) : u.href;
  if (mine && (u.pathname.startsWith('/api/') || u.pathname === `${BASE}release.json`)) return;
  if (mine || u.pathname.startsWith('/pub/a/')) e.respondWith(serve(e.request, key));
});
