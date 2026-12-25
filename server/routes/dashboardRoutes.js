import express from 'express';

import { getDashboardStats, getMonthlyRevenue, getInvoiceStatusStats } from '../controllers/dashboardController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/stats', getDashboardStats);
router.get('/monthly-revenue', getMonthlyRevenue);
router.get('/invoice-status', getInvoiceStatusStats);

export default router;