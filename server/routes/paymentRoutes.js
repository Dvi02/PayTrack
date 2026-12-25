import express from 'express';

import {
  recordPayment,
  getPayments
} from '../controllers/paymentController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All payment routes require authentication
router.use(authMiddleware);

// Record a payment
router.post('/', recordPayment);

// Get all payments
router.get('/', getPayments);

export default router;