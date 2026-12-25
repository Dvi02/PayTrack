import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from './firebase';

const VAPID_KEY = 'BJsVyjO7PkMz-cXwzlhjZ78UXGzl7dK6T8zAu6izfSFB5jv6QXBC8suYuHPzkxt8UazOk_0172ABmIsyMeNDVx4';

export const requestNotificationPermission = async () => {
  try {
    if (!('Notification' in window)) {
      throw new Error('Browser notifications are not supported.');
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      throw new Error('Notification permission was not granted.');
    }

    const registration = await navigator.serviceWorker.register(
      '/firebase-messaging-sw.js'
    );

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    if (!token) {
      throw new Error('Unable to generate Firebase notification token.');
    }

    console.log('FCM Token generated successfully');

    return token;

  } catch (error) {
    console.error('Notification Error:', error.message);
    return null;
  }
};

export const listenForNotifications = (callback) => {
  return onMessage(messaging, (payload) => {
    console.log('Foreground notification:', payload);

    if (callback) {
      callback(payload);
    }
  });
};