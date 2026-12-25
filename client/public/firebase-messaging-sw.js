importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyDheammBIrSrK69uWICRY4-j3Tog--xzKY",
    authDomain: "paytrack-c111e.firebaseapp.com",
    projectId: "paytrack-c111e",
    storageBucket: "paytrack-c111e.firebasestorage.app",
    messagingSenderId: "457084320421",
    appId: "1:457084320421:web:e103fab42e6f9e4f9a2b4c"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('Background notification:', payload);

  const notificationTitle =
    payload.notification?.title || 'PayTrack Reminder';

  const notificationOptions = {
    body: payload.notification?.body || 'You have a payment reminder.',
    icon: '/favicon.ico'
  };

  self.registration.showNotification(
    notificationTitle,
    notificationOptions
  );
});