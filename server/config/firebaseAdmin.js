import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Load credentials from environment variable in production,
// or from the local JSON file during development.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    : JSON.parse(
        readFileSync(
            join(dirname(fileURLToPath(import.meta.url)), 'firebase-service-account.json'),
            'utf8'
        )
    );

const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount)
    });

const admin = {
    messaging: () => getMessaging(firebaseApp)
};

export default admin;