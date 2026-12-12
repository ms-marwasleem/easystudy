/* ADMIN service worker (2026-12-08): own scope /admin/, only for the dashboard installed on the admin's phone. The push carries no text: it asks the server what is new. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// the page keeps «users seen at» in Cache Storage (localStorage is not reachable here); the server answers with the total for the icon badge
async function seenAt() { try { const r = await (await caches.open('adm-state')).match('/__since'); return r ? +(await r.text()) || 0 : 0; } catch (x) { return 0; } }
self.addEventListener('push', e => e.waitUntil((async () => {
  let evs = [], badge = null;
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (sub) { const r = await fetch(new URL('/api/admin/push/note', self.location.origin).href, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, since: await seenAt() }) }); const j = await r.json(); evs = j.events || []; if (typeof j.badge === 'number') badge = j.badge; }
  } catch (x) {}
  try { if (badge !== null && self.navigator.setAppBadge) { badge ? await self.navigator.setAppBadge(badge) : await self.navigator.clearAppBadge(); } } catch (x) {}
  // a notification must always be shown (iOS drops the permission otherwise)
  const t = evs.length ? (evs.length === 1 ? evs[0].title : evs.length + ' تنبيهات جديدة') : 'EasyStudy Admin';
  const b = evs.length ? evs.map(x => x.title + (x.body ? ': ' + x.body : '')).join('\n') : 'فيه حاجة جديدة في الداشبورد';
  const k = evs.length ? evs[evs.length - 1].kind : '';
  await self.registration.showNotification(t, { body: b, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'es-admin-' + Date.now(), data: { url: '/admin.html?go=' + (k === 'signup' ? 'users' : 'subs') } });
  try { const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); cs.forEach(c => c.postMessage({ type: 'admin-refresh' })); } catch (x) {}
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = new URL((e.notification.data && e.notification.data.url) || '/admin.html', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(w => /\/admin\.html/.test(w.url));
    if (c) { c.postMessage({ type: 'admin-go', url: to }); return c.focus(); }
    return self.clients.openWindow(to);
  }));
});
