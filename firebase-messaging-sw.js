importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBEw7edw-jRq47N_d1fJUvBSVnROJ6eCcE",
  authDomain: "messanger-817c9.firebaseapp.com",
  databaseURL: "https://messanger-817c9-default-rtdb.firebaseio.com",
  projectId: "messanger-817c9",
  storageBucket: "messanger-817c9.appspot.com",
  messagingSenderId: "678307855723",
  appId: "1:678307855723:web:ac21ee338a71dd34f9602e"
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage(payload => {
  const title = payload.notification?.title || "PrivateChat";
  return self.registration.showNotification(title, {
    body: payload.notification?.body || "You received a new message",
    icon: "./icons/icon-192.png",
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
