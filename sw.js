/* Set-Up: Web Push. Показывает уведомления о сообщениях и приглашениях и ставит число на иконку приложения. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const jobs = [self.registration.showNotification(d.title || 'Set-Up', { body: d.body || '', tag: d.tag || undefined, icon: 'apple-touch-icon.png', badge: 'favicon-32x32.png', data: { url: d.url || './?open=up' } })];
  const nav = self.navigator;
  if (typeof d.badge === 'number' && nav && 'setAppBadge' in nav) jobs.push((d.badge > 0 ? nav.setAppBadge(d.badge) : nav.clearAppBadge()).catch(() => {}));
  jobs.push(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => list.forEach(c => c.postMessage({ type: 'push' }))));
  e.waitUntil(Promise.all(jobs));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './?open=up', self.registration.scope).href;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) { await c.focus(); c.postMessage({ type: 'open-up' }); return; }
    }
    await self.clients.openWindow(url);
  })());
});
