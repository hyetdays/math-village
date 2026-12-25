/* 홈 화면 앱: 인터넷이 끊겼을 때 안내 화면을 보여 주는 일만 합니다. 게임 파일은 저장해 두지 않으므로 늘 새 버전이 열립니다. */
const BOX = 'math-village-1', OFF = '/offline';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.add(new Request(OFF, { cache: 'reload' })))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('math-village-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => (await caches.match(OFF)) || Response.error())); });
/* 관리자의 입장 알림. 게임 화면을 보고 있으면 게임 안에 띄우고, 아니면 휴대폰 알림으로 띄웁니다. 여러 명이 들어와도 알림 하나에 이름을 모읍니다. */
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch {} const see = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.visibilityState === 'visible');
  if (see && !d.test) { see.postMessage({ ring: d }); return; }
  const R = self.registration, o = { icon: '/app/icon-192.png', badge: '/app/badge-96.png', lang: 'ko' }; if (d.test) return R.showNotification('수학 마을', { ...o, body: '입장 알림을 켰어요. 누가 들어오면 이렇게 알려 드릴게요', tag: 'ring-test' });
  const l = [...new Set([...((await R.getNotifications({ tag: 'ring' }))[0]?.data?.l || []), String(d.n || '친구')])].slice(-6);
  return R.showNotification('수학 마을', { ...o, body: `${l.join(', ')} 님이 들어왔어요\n지금 ${d.v > 1 ? `${d.v}번 ` : ''}마을에 ${d.on || 1}명이 있어요`, tag: 'ring', renotify: true, data: { l } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('/')).catch(() => self.clients.openWindow('/'))); });
