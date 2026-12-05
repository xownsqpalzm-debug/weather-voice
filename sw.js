// 앱 파일을 휴대폰에 저장해 두는 일꾼 (빨리 켜지고, 인터넷이 끊겨도 화면은 열리게)
const CACHE = 'weather-voice-v1';
const SHELL = ['./', 'index.html', 'worker.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('weather-voice-') && k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // 우리 앱 파일만 다룬다 (날씨 정보·AI 파일은 건드리지 않음)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // 새 버전이 있으면 먼저 받아 오고, 인터넷이 안 되면 저장해 둔 것으로
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
