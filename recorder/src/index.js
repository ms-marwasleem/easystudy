// Recorder for Ahmed's Arabic audio. Static page in public/, recordings in KV.
// Password: the first person to open the page chooses it (stored hashed in KV); every /api call needs it.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const hash = async (pw, salt) => {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
};
const safe = id => /^[\w~.\-]{1,190}$/.test(id);
const b64 = buf => { let s = '', u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

async function listAll(kv, prefix) {
  const out = []; let cursor;
  do { const r = await kv.list({ prefix, cursor }); out.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return out;
}
const readJson = async (kv, prefix) => (await Promise.all((await listAll(kv, prefix)).map(k => kv.get(k.name, 'json')))).filter(Boolean);

// Public read-only side for the app (no password, CORS open): GET /pub/manifest = what is recorded, GET /pub/a/<id> = the sound.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS' };
// KV free plan allows only ~1000 list() calls a day, so the public manifests are NOT listed per request: each is one stored key
// (pub:manifest / pub:pics) that is read with get() and updated whenever a recording or picture is saved or removed.
// Only when the key does not exist yet is it built once from a list (metadata rides on the key).
async function pubMan(kv, name, prefix) { // {id: {path, parts?, alt?, ts, mime}}
  const stored = await kv.get(name, 'json');
  if (stored) return stored;
  const out = {};
  if (!prefix) { await kv.put(name, '{}'); return out; } // new stores start empty
  for (const k of await listAll(kv, prefix)) if (k.metadata) out[k.name.slice(2)] = k.metadata;
  await kv.put(name, JSON.stringify(out));
  return out;
}
const manifest = kv => pubMan(kv, 'pub:manifest', 'm:');
const picManifest = kv => pubMan(kv, 'pub:pics', 'j:');
async function setPub(kv, name, prefix, id, md) { // md = metadata to store, or null to remove
  try { const m = await pubMan(kv, name, prefix); if (md) m[id] = md; else delete m[id]; await kv.put(name, JSON.stringify(m)); } catch (e) {}
}

// Everything the page lists is kept in ONE stored key per kind (idx:m recordings, idx:s splits, idx:c requested slots, idx:g regen, idx:j pictures),
// so the page never lists KV or does hundreds of gets per load (that made /api/list fail with a 500 and left the library empty).
// idxdone:<kind> is set by /api/migrate once the old keys were copied in.
async function idxSet(kv, pre, id, obj) {
  const x = (await kv.get('idx:' + pre, 'json')) || {};
  if (obj) x[id] = obj; else delete x[id];
  await kv.put('idx:' + pre, JSON.stringify(x));
}

const cached = async (req, ctx, build) => { // 15 s edge cache so many app loads cost one KV list
  const cache = caches.default, key = new Request(new URL(req.url).origin + new URL(req.url).pathname);
  let r = await cache.match(key);
  if (r) return r;
  r = new Response(JSON.stringify(await build()), { headers: { ...CORS, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' } });
  ctx && ctx.waitUntil ? ctx.waitUntil(cache.put(key, r.clone())) : 0;
  return r;
};


// ================= EDITORS, LIBRARIES, SOURCE (2026-11-26) =================
// Libraries: ar / en (sounds), pics. Per library two sound stores: rec = «أصوات مسجلة» (starts empty), rdy = «أصوات جاهزة» (the sounds the app uses today + uploads over them).
// KV: usr:<name> {salt,h,libs,modes,ts} (password only as PBKDF2 hash), idx:u = public list of editors, tok:<sha256 of token> = session,
//     a:/m: = sound bytes + meta under ids "<rec|rdy>~<lib>~<slot>", idx:<rec|rdy>-<lib> = what is in each store, pub:<rec|rdy>-<lib> = the public manifest of the store,
//     cfg:src = {ar:'ready'|'recorded', en:...} THE one place the apps read to know which store they play (dashboard + library admin both write it), pub:split-<lib> = applied splits.
const TABS = ['words', 'texts']; // the two tabs under each subject in the sound libraries: «الكلمات» / «محتوى الدروس» (per editor; editors saved before this existed get both)
const LIBS = ['ar', 'en', 'pics'], SOUND_LIBS = ['ar', 'en'], STORES = { rec: 'rec', rdy: 'ready' };
const STUDY = env => (env.STUDY_ORIGIN || 'https://easystudy.marwasleem.workers.dev').replace(/\/$/, '');
const pbk = async (pw, salt) => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']); const d = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 20000 }, k, 256); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); };
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const okName = n => /^[A-Za-z0-9_.\-]{2,32}$/.test(n || '');
async function adminCodeOk(env, code) { // returns 'ok' | 'wrong' | 'svc' (the app Worker could not be reached / answered something else). The dashboard admin code is checked by the app Worker itself, so no second copy of it is kept here
  if (!code) return 'wrong';
  const u = STUDY(env) + '/api/admin/stats', o = { headers: { authorization: 'Bearer ' + code } };
  try {
    const r = env.STUDY_SVC ? await env.STUDY_SVC.fetch(u, o) : await fetch(u, o); // service binding: a Worker cannot fetch another workers.dev Worker of the same account by URL
    if (r.ok) return 'ok';
    if (r.status === 401 || r.status === 403) return 'wrong';
    return 'svc';
  } catch (e) { return 'svc'; }
}
async function login(req, env) {
  const kv = env.REC; let b; try { b = await req.json(); } catch (e) { return J({ error: 'bad' }, 400); }
  let name = String(b.user || '').trim().toLowerCase(); const pw = String(b.pw || '').trim(), lib = String(b.lib || '');
  if (!pw) return J({ error: 'auth' }, 401);
  if (!name) name = 'admin'; // empty username = the admin: only the dashboard admin code is checked below (an empty name can never reach the editors' branch)
  let rec = null;
  if (name === 'admin') {
    const old = await kv.get('cfg:pw', 'json'); // the library's own password from before the editors system (hashed, still in KV): it still opens the admin account
    if (old && old.salt && (await hash(pw, old.salt)) === old.h) { const t = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''); await kv.put('tok:' + (await sha(t)), JSON.stringify({ u: 'admin' }), { expirationTtl: 60 * 60 * 24 * 30 }); return J({ ok: true, token: t, ...view('admin', null) }); }
    const r = await adminCodeOk(env, pw); if (r === 'svc') return J({ error: 'server' }, 503); if (r !== 'ok') return J({ error: 'auth' }, 401); }
  else {
    const u = await kv.get('usr:' + name, 'json'); if (!u || (await pbk(pw, u.salt)) !== u.h) return J({ error: 'auth' }, 401);
    if (LIBS.includes(lib) && (!(u.libs || []).includes(lib) || !(u.modes || []).length)) return J({ error: 'lib' }, 403); // right password, but this library is not allowed for this account
    rec = u;
  }
  const token = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
  await kv.put('tok:' + (await sha(token)), JSON.stringify({ u: name }), { expirationTtl: 60 * 60 * 24 * 30 });
  return J({ ok: true, token, ...view(name, rec) });
}
const view = (name, u) => name === 'admin' ? { user: 'admin', admin: true, libs: LIBS, modes: ['rec', 'ready'], tabs: TABS } : { user: name, admin: false, libs: u.libs || [], modes: u.modes || [], tabs: u.tabs || TABS, split: !!u.split };
async function who(req, env) {
  const t = req.headers.get('x-token'); if (!t) return null;
  const s = await env.REC.get('tok:' + (await sha(t)), 'json'); if (!s) return null;
  if (s.u === 'admin') return view('admin');
  const u = await env.REC.get('usr:' + s.u, 'json'); // deleted editor = signed out at once; changed permissions apply at once
  return u ? view(s.u, u) : null;
}
const slotId = (store, lib, key) => { const k = key.replace(/[\/:]/g, '~'); const id = store + '~' + lib + '~' + k; return /^[\w~.\-]{1,190}$/.test(id) ? id : null; };
const srcOf = async kv => ({ ar: 'ready', en: 'ready', ...((await kv.get('cfg:src', 'json')) || {}) });
async function activeManifest(kv) { // what the apps play: per library the store the admin chose; same shape the apps always read ({id:{path,parts,alt,ts,mime}})
  const src = await srcOf(kv), out = {};
  for (const lib of SOUND_LIBS) { const st = src[lib] === 'recorded' ? 'rec' : 'rdy'; Object.assign(out, (await kv.get('pub:' + st + '-' + lib, 'json')) || {}); }
  return out;
}
async function notice(kv, me, o) { // a change the live apps still need acted on (new split / new or removed sound): kept for the admin, shown in the library and the dashboard until cleared
  try { const l = (await kv.get('idx:notice', 'json')) || []; l.unshift({ id: crypto.randomUUID().slice(0, 8), ts: Date.now(), by: me.user, ...o }); await kv.put('idx:notice', JSON.stringify(l.slice(0, 200))); } catch (e) {}
}
async function handleNew(req, env, url, p, me, ctx) {
  const kv = env.REC, m = req.method, seg = p.split('/').filter(Boolean); // api, x, ...
  const can = (lib, store) => me.admin || (me.libs.includes(lib) && me.modes.includes(STORES[store]));
  if (p === '/api/me') return J(me);
  if (p === '/api/logout' && m === 'POST') { const t = req.headers.get('x-token') || ''; if (t) await kv.delete('tok:' + (await sha(t))); return J({ ok: true }); } // sign-out ends the session on the server too
  if (p === '/api/users' || p.startsWith('/api/users/')) {
    if (!me.admin) return J({ error: 'forbidden' }, 403);
    if (p === '/api/users' && m === 'GET') return J({ users: Object.values((await kv.get('idx:u', 'json')) || {}) });
    const name = decodeURIComponent(seg[2] || (await req.clone().json().catch(() => ({}))).user || '').trim().toLowerCase();
    if (!okName(name) || name === 'admin') return J({ error: 'bad-name' }, 400);
    const idx = (await kv.get('idx:u', 'json')) || {}, old = await kv.get('usr:' + name, 'json');
    if (m === 'DELETE') { await kv.delete('usr:' + name); delete idx[name]; await kv.put('idx:u', JSON.stringify(idx)); return J({ ok: true }); }
    if (m === 'POST' || m === 'PUT') {
      const b = await req.json().catch(() => ({})), libs = (b.libs || []).filter(x => LIBS.includes(x)), modes = (b.modes || []).filter(x => x === 'rec' || x === 'ready'), tabs = Array.isArray(b.tabs) ? b.tabs.filter(x => TABS.includes(x)) : ((old && old.tabs) || TABS), split = typeof b.split === 'boolean' ? b.split : !!(old && old.split);
      if (m === 'POST' && old) return J({ error: 'exists' }, 409);
      if (m === 'PUT' && !old) return J({ error: 'none' }, 404);
      let salt = old && old.salt, h = old && old.h;
      if (b.pw) { if (String(b.pw).length < 6) return J({ error: 'short-pw' }, 400); salt = crypto.randomUUID(); h = await pbk(String(b.pw), salt); }
      if (!h) return J({ error: 'pw-needed' }, 400);
      await kv.put('usr:' + name, JSON.stringify({ salt, h, libs, modes, tabs, split, ts: (old && old.ts) || Date.now() }));
      idx[name] = { user: name, libs, modes, tabs, split, ts: (old && old.ts) || Date.now() }; await kv.put('idx:u', JSON.stringify(idx)); return J({ ok: true });
    }
  }
  if (p === '/api/source') { // THE choice «apps play ready or recorded sounds», per library; one key, written from the dashboard and from the library admin page
    if (m === 'GET') return J(await srcOf(kv));
    if (m === 'PUT' && me.admin) { const b = await req.json().catch(() => ({})), cur = await srcOf(kv); for (const l of SOUND_LIBS) if (b[l] === 'ready' || b[l] === 'recorded') cur[l] = b[l]; cur.ts = Date.now(); await kv.put('cfg:src', JSON.stringify(cur)); return J({ ok: true, ...cur }); }
    return J({ error: 'forbidden' }, 403);
  }
  if (p === '/api/notices') { // admin only: pending changes (splits to apply, new/changed/removed sounds)
    if (!me.admin) return J({ error: 'forbidden' }, 403);
    if (m === 'GET') return J({ items: (await kv.get('idx:notice', 'json')) || [] });
    if (m === 'DELETE') { const id = url.searchParams.get('id'); const l = ((await kv.get('idx:notice', 'json')) || []).filter(x => id && id !== 'all' ? x.id !== id : false); await kv.put('idx:notice', JSON.stringify(l)); return J({ ok: true, items: l }); }
  }
  if (seg[1] !== 'lib' || !SOUND_LIBS.includes(seg[2])) return null;
  const lib = seg[2], what = seg[3], id = seg[4];
  if (what === 'split') { // admin only: splits saved here wait until «طبّق التقسيمة», which puts them on the live app (pub:split-<lib>)
    if (!me.admin && !(me.split && me.libs.includes(lib) && (m === 'GET' || (m === 'PUT' && id !== 'apply')))) return J({ error: 'forbidden' }, 403); // editors with the «تعديل التقسيمة» option can read and save splits, only the admin applies them
    const pend = (await kv.get('idx:split-' + lib, 'json')) || {}, live = (await kv.get('pub:split-' + lib, 'json')) || {};
    if (m === 'GET') return J({ pending: pend, live });
    if (m === 'POST' && id === 'apply') { Object.entries(pend).forEach(([k, v]) => { live[k] = { word: v.word, parts: v.parts, ts: Date.now() }; }); await kv.put('pub:split-' + lib, JSON.stringify(live)); await kv.put('idx:split-' + lib, '{}'); await kv.put('idx:notice', JSON.stringify(((await kv.get('idx:notice', 'json')) || []).filter(x => !(x.type === 'split' && x.lib === lib)))); return J({ ok: true, applied: Object.keys(pend).length }); }
    if (id && !safe(id)) return J({ error: 'bad id' }, 400);
    if (m === 'PUT') { const b = await req.json().catch(() => ({})); if (!Array.isArray(b.parts) || !b.word) return J({ error: 'bad' }, 400); pend[id] = { id, word: b.word, parts: b.parts.map(String), ts: Date.now() }; await kv.put('idx:split-' + lib, JSON.stringify(pend)); await notice(kv, me, { type: 'split', lib, label: b.word, parts: b.parts.map(String) }); return J({ ok: true }); }
    if (m === 'DELETE') { delete pend[id]; delete live[id]; await kv.put('idx:split-' + lib, JSON.stringify(pend)); await kv.put('pub:split-' + lib, JSON.stringify(live)); return J({ ok: true }); }
    return J({ error: 'not found' }, 404);
  }
  const store = what; if (!STORES[store]) return null;
  if (!can(lib, store)) return J({ error: 'forbidden' }, 403);
  const ixn = 'idx:' + store + '-' + lib;
  if (!id && m === 'GET') return J({ items: Object.values((await kv.get(ixn, 'json')) || {}) });
  if (!id || !safe(id) || !id.startsWith(store + '~' + lib + '~')) return J({ error: 'bad id' }, 400);
  if (m === 'GET') { const buf = await kv.get('a:' + id, 'arrayBuffer'), mt = await kv.get('m:' + id, 'json'); return buf ? new Response(buf, { headers: { 'content-type': (mt && mt.mime) || 'audio/webm', 'cache-control': 'no-store' } }) : J({ error: 'none' }, 404); }
  if (m === 'PUT') {
    const meta = JSON.parse(decodeURIComponent(url.searchParams.get('meta') || '{}')); meta.id = id; meta.ts = Date.now();
    if (url.searchParams.get('mute') === '1') { meta.mute = true; meta.mime = ''; await kv.delete('a:' + id); } // ready sound switched off: the app plays silence for that file
    else { const buf = await req.arrayBuffer(); if (buf.byteLength < 500 || buf.byteLength > 20e6) return J({ error: 'size' }, 400); meta.size = buf.byteLength; meta.mime = (req.headers.get('content-type') || 'audio/webm').split(';')[0]; await kv.put('a:' + id, buf); }
    const md = { path: meta.path, parts: meta.parts, alt: meta.alt, ts: meta.ts, mime: meta.mime, mute: meta.mute }; await kv.put('m:' + id, JSON.stringify(meta), { metadata: md });
    await idxSet(kv, ixn.slice(4), id, meta); await setPub(kv, 'pub:' + store + '-' + lib, '', id, md); await notice(kv, me, { type: meta.mute ? 'sound-mute' : 'sound', lib, store, label: meta.label || meta.path || id }); return J({ ok: true, ts: meta.ts });
  }
  if (m === 'DELETE') { await kv.delete('a:' + id); await kv.delete('m:' + id); await idxSet(kv, ixn.slice(4), id, null); await setPub(kv, 'pub:' + store + '-' + lib, '', id, null); await notice(kv, me, { type: 'sound-del', lib, store, label: id.split('~').slice(2).join('/') }); return J({ ok: true }); }
  return null;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname, kv = env.REC;
    if (p.startsWith('/pub/')) {
      if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
      if (p === '/pub/manifest') return cached(req, ctx, () => manifest(kv)).catch(e => new Response(JSON.stringify({ error: String(e && e.message || e) }), { status: 503, headers: { ...CORS, 'content-type': 'application/json' } }));
      if (p === '/pub/active') return cached(req, ctx, () => activeManifest(kv)).catch(e => new Response(JSON.stringify({ error: String(e && e.message || e) }), { status: 503, headers: { ...CORS, 'content-type': 'application/json' } }));
      if (p === '/pub/source') return new Response(JSON.stringify(await srcOf(kv)), { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
      if (p === '/pub/splits') return cached(req, ctx, async () => ({ ar: (await kv.get('pub:split-ar', 'json')) || {}, en: (await kv.get('pub:split-en', 'json')) || {} }));
      if (p === '/pub/pics') return cached(req, ctx, () => picManifest(kv)).catch(e => new Response(JSON.stringify({ error: String(e && e.message || e) }), { status: 503, headers: { ...CORS, 'content-type': 'application/json' } }));
      const id = p.split('/')[3];
      if (p.startsWith('/pub/p/') && id && safe(id)) {
        const buf = await kv.get('i:' + id, 'arrayBuffer'), m = await kv.get('j:' + id, 'json');
        if (!buf) return new Response('none', { status: 404, headers: CORS });
        return new Response(buf, { headers: { ...CORS, 'content-type': (m && m.mime) || 'image/png', 'cache-control': url.searchParams.get('v') ? 'public, max-age=31536000, immutable' : 'no-cache' } });
      }
      if (p.startsWith('/pub/a/') && id && safe(id)) {
        const buf = await kv.get('a:' + id, 'arrayBuffer'), m = await kv.get('m:' + id, 'json');
        if (!buf) return new Response('none', { status: 404, headers: CORS });
        // the app asks with ?v=<timestamp>, so a new recording is a new address: cache for good
        return new Response(buf, { headers: { ...CORS, 'content-type': (m && m.mime) || 'audio/webm', 'cache-control': url.searchParams.get('v') ? 'public, max-age=31536000, immutable' : 'no-cache' } });
      }
      return new Response('not found', { status: 404, headers: CORS });
    }
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    // ---- sign-in (2026-11-26): editors have a username + password (salted PBKDF2 hash in KV, never plain); the admin signs in as "admin" with the dashboard admin code ----
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...CORS, 'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type, x-token' } });
    const out = async r => { const x = await r; const h = new Headers(x.headers); h.set('access-control-allow-origin', '*'); return new Response(x.body, { status: x.status, headers: h }); };
    if (p === '/api/login' && req.method === 'POST') return out(login(req, env));
    const me = await who(req, env);
    if (!me) return out(J({ error: 'auth' }, 401));
    const mine = await handleNew(req, env, url, p, me, ctx);
    if (mine) return out(mine);
    // everything below is the older API of the picture library page (pics.html) and the old Arabic page: allowed by library permission
    const parts = p.split('/').filter(Boolean); // api, kind, id
    const kind = parts[1], id = parts[2];
    if (kind === 'check') return out(J({ ok: true }));
    const picKinds = ['pic', 'picdel', 'picreq', 'list'];
    if (!(me.admin || (picKinds.includes(kind) && me.libs.includes('pics')))) return out(J({ error: 'forbidden' }, 403));
    if (kind === 'migrate' && req.method === 'POST') { // one-time copy of old m:/s:/c:/g:/j: keys into idx:<kind>, 60 keys per call: ?pre=c[&cursor=..]; also ?pre=m&ids=a,b,c copies given ids
      const pre = url.searchParams.get('pre'); if (!'mscgj'.includes(pre) || pre.length !== 1) return J({ error: 'pre' }, 400);
      try {
        const x = (await kv.get('idx:' + pre, 'json')) || {};
        const ids = url.searchParams.get('ids');
        if (ids) { for (const i of ids.split(',').filter(safe)) { const v = await kv.get(pre + ':' + i, 'json'); if (v && !x[i]) x[i] = v; } await kv.put('idx:' + pre, JSON.stringify(x)); return J({ ok: true, n: Object.keys(x).length }); }
        const r = await kv.list({ prefix: pre + ':', cursor: url.searchParams.get('cursor') || undefined, limit: 60 });
        const vals = await Promise.all(r.keys.map(k => kv.get(k.name, 'json')));
        r.keys.forEach((k, i) => { const id = k.name.slice(2); if (vals[i] && !x[id]) x[id] = vals[i]; });
        await kv.put('idx:' + pre, JSON.stringify(x));
        if (r.list_complete) await kv.put('idxdone:' + pre, '1');
        return J({ ok: true, n: Object.keys(x).length, done: r.list_complete, cursor: r.list_complete ? null : r.cursor });
      } catch (e) { return J({ error: String(e && e.message || e) }, 500); }
    }
    if (kind === 'migrate-done' && req.method === 'POST') { const pre = url.searchParams.get('pre'); if (!'mscgj'.includes(pre) || pre.length !== 1) return J({ error: 'pre' }, 400); await kv.put('idxdone:' + pre, '1'); return J({ ok: true }); }
    const idxAll = async pre => { if (!(await kv.get('idxdone:' + pre))) throw new Error('not-migrated'); return Object.values((await kv.get('idx:' + pre, 'json')) || {}); };
    if (kind === 'list') {
      try { return J({ rec: await idxAll('m'), splits: await idxAll('s'), custom: await idxAll('c'), regen: await idxAll('g'), pics: await idxAll('j'), picreq: Object.values((await kv.get('idx:q', 'json')) || {}), picdel: Object.values((await kv.get('idx:x', 'json')) || {}) }); }
      catch (e) { return J({ error: String(e && e.message || e) }, 503); }
    }
    if (kind === 'export') { // everything in the format tools/ar-library/import_recordings.py reads; ?offset=&limit= to take it in pieces (default 40 recordings)
      try {
        const metas = await idxAll('m'), off = +url.searchParams.get('offset') || 0, lim = +url.searchParams.get('limit') || 40, docs = [];
        for (const m of metas.slice(off, off + lim)) { const buf = await kv.get('a:' + m.id, 'arrayBuffer'); if (buf) docs.push({ ...m, b64: b64(buf) }); }
        return J({ audio: docs, splits: await idxAll('s'), total: metas.length, offset: off });
      } catch (e) { return J({ error: String(e && e.message || e) }, 503); }
    }
    if (!id || !safe(id)) return J({ error: 'bad id' }, 400);
    if (kind === 'picdel') { // Ahmed 2026-11-16: the red bin on the picture library page only MARKS a picture for removal (list of ids, nothing is served differently); the removal itself is done in the project files
      if (req.method === 'PUT') { const m = { id, path: url.searchParams.get('path') || id, ts: Date.now() }; await idxSet(kv, 'x', id, m); return J({ ok: true }); }
      if (req.method === 'DELETE') { await idxSet(kv, 'x', id, null); return J({ ok: true }); }
    }
    if (kind === 'pic') { // PUT body = the image (meta in ?meta=), PUT with ?meta alias only = point this picture at another one, DELETE = back to the shipped picture
      if (req.method === 'GET') { const buf = await kv.get('i:' + id, 'arrayBuffer'), m = await kv.get('j:' + id, 'json'); return buf ? new Response(buf, { headers: { 'content-type': (m && m.mime) || 'image/png', 'cache-control': 'no-store' } }) : J({ error: 'none' }, 404); }
      if (req.method === 'PUT') try {
        const meta = JSON.parse(decodeURIComponent(url.searchParams.get('meta') || '{}')); meta.id = id; meta.ts = Date.now();
        if (meta.alias) { delete meta.mime; await kv.delete('i:' + id); }
        else {
          const buf = await req.arrayBuffer();
          if (buf.byteLength < 100 || buf.byteLength > 6e6) return J({ error: 'size' }, 400);
          meta.size = buf.byteLength; meta.mime = (req.headers.get('content-type') || 'image/png').split(';')[0];
          if (!/^image\//.test(meta.mime)) return J({ error: 'type' }, 400);
          await kv.put('i:' + id, buf);
        }
        const pmd = { path: meta.path, alias: meta.alias, ts: meta.ts, mime: meta.mime }; await kv.put('j:' + id, JSON.stringify(meta), { metadata: pmd }); await idxSet(kv, 'j', id, meta); await setPub(kv, 'pub:pics', 'j:', id, pmd); return J({ ok: true });
      } catch (e) { return J({ error: String(e && e.message || e) }, 500); } // show the real reason (e.g. KV daily write limit) instead of a bare 500
      if (req.method === 'DELETE') { await kv.delete('i:' + id); await kv.delete('j:' + id); await idxSet(kv, 'j', id, null); await setPub(kv, 'pub:pics', 'j:', id, null); return J({ ok: true }); }
    }
    if (kind === 'audio') {
      if (req.method === 'GET') { const buf = await kv.get('a:' + id, 'arrayBuffer'), m = await kv.get('m:' + id, 'json'); return buf ? new Response(buf, { headers: { 'content-type': (m && m.mime) || 'audio/webm', 'cache-control': 'no-store' } }) : J({ error: 'none' }, 404); }
      if (req.method === 'PUT') {
        const buf = await req.arrayBuffer();
        if (buf.byteLength < 500 || buf.byteLength > 20e6) return J({ error: 'size' }, 400);
        const meta = JSON.parse(decodeURIComponent(url.searchParams.get('meta') || '{}'));
        meta.id = id; meta.size = buf.byteLength; meta.ts = Date.now(); meta.mime = (req.headers.get('content-type') || 'audio/webm').split(';')[0];
        const amd = { path: meta.path, parts: meta.parts, alt: meta.alt, ts: meta.ts, mime: meta.mime }; await kv.put('a:' + id, buf); await kv.put('m:' + id, JSON.stringify(meta), { metadata: amd }); await idxSet(kv, 'm', id, meta); await setPub(kv, 'pub:manifest', 'm:', id, amd); return J({ ok: true });
      }
      if (req.method === 'DELETE') { await kv.delete('a:' + id); await kv.delete('m:' + id); await idxSet(kv, 'm', id, null); await setPub(kv, 'pub:manifest', 'm:', id, null); return J({ ok: true }); }
    }
    const pre = { split: 's:', custom: 'c:', regen: 'g:', picreq: 'q:' }[kind]; // picreq = pictures asked from Marwa (empty slots on the picture library page)
    if (pre) {
      if (req.method === 'PUT') { const o = await req.json(); o.id = id; o.ts = Date.now(); await kv.put(pre + id, JSON.stringify(o)); await idxSet(kv, pre[0], id, o); return J({ ok: true }); }
      if (req.method === 'DELETE') { await kv.delete(pre + id); await idxSet(kv, pre[0], id, null); return J({ ok: true }); }
    }
    return J({ error: 'not found' }, 404);
  }
};
