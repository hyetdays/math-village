/* 홈 화면 앱: 인터넷이 끊겼을 때 안내 화면을 보여 주는 일만 합니다. 게임 파일은 저장해 두지 않으므로 늘 새 버전이 열립니다. */
const BOX = 'math-village-1', OFF = '/offline';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.add(new Request(OFF, { cache: 'reload' })))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('math-village-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => (await caches.match(OFF)) || Response.error())); });
