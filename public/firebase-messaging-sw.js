importScripts(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyDC1robogPzPGJUO6vC1E0qR1aosCdO0mM",
  authDomain: "drbridge-42e54.firebaseapp.com",
  projectId: "drbridge-42e54",
  storageBucket: "drbridge-42e54.firebasestorage.app",
  messagingSenderId: "934573043952",
  appId: "1:934573043952:web:0a4b03c0ec341d5fb55235",
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("Received background message: ", payload);

  const notificationTitle = payload.notification?.title || "New Message";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new message",
    icon: "/icon-192x192.png",
    badge: "/icon-72x72.png",
    data: payload.data || {},
    vibrate: [200, 100, 200, 100, 200, 100, 200], // Vibration pattern
    tag: payload.data?.chatId || "new-message", // Group notifications by chat
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data.url || "/messages";

  event.waitUntil(
    clients.matchAll({ type: "window" }).then((clientList) => {
      // Check if there's already a window/tab open with the target URL
      for (const client of clientList) {
        if (client.url === urlToOpen && "focus" in client) {
          return client.focus();
        }
      }

      // If no client found, open a new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
