importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBEw7edw-jRq47N_d1fJUvSrnVROJ6eCcE",
  authDomain: "messanger-817c9.firebaseapp.com",
  databaseURL: "https://messanger-817c9-default-rtdb.firebaseio.com",
  projectId: "messanger-817c9",
  storageBucket: "messanger-817c9.appspot.com",
  messagingSenderId: "678307855723",
  appId: "1:678307855723:web:ac21ee338a71dd34f9602e"
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage(payload => {
  const title = payload.data?.title || payload.notification?.title || "PrivateChat";
  return self.registration.showNotification(title, {
    body: payload.data?.body || payload.notification?.body || "You received a new message",
    data: { url: payload.data?.url || "./chat.html" },
    tag: "privatechat-message",
    renotify: false
  });
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./chat.html", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});

const CACHE_NAME = 'private-chat-pwa-v1';
const APP_SHELL = ['./', './index.html', './chat.html', './crypto.js', './manifest.webmanifest'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then(r => r || caches.match('./index.html'))));
});
