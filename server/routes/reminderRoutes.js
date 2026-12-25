import express from 'express';

import {
  createReminder,
  getReminders
} from '../controllers/reminderController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/', createReminder);
router.get('/', getReminders);

export default router;