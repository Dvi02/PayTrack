import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
    apiKey: "AIzaSyDheammBIrSrK69uWICRY4-j3Tog--xzKY",
    authDomain: "paytrack-c111e.firebaseapp.com",
    projectId: "paytrack-c111e",
    storageBucket: "paytrack-c111e.firebasestorage.app",
    messagingSenderId: "457084320421",
    appId: "1:457084320421:web:e103fab42e6f9e4f9a2b4c"
};

const app = initializeApp(firebaseConfig);

export const messaging = getMessaging(app);