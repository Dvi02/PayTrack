import express from 'express';

import {
    saveFCMToken,
    sendTestNotification
} from '../controllers/notificationController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/token', saveFCMToken);
router.post('/test', sendTestNotification);

export default router;