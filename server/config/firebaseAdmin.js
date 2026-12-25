import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

import serviceAccount from './firebase-service-account.json' with {
    type: 'json'
};

const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount)
    });

const admin = {
    messaging: () => getMessaging(firebaseApp)
};

export default admin;