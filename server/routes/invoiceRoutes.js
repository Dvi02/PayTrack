import express from 'express';

import {
  createInvoice,
  getInvoices,
  updateInvoice,
  deleteInvoice
} from '../controllers/invoiceController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All invoice routes require authentication
router.use(authMiddleware);

// Create invoice
router.post('/', createInvoice);

// Get all invoices
router.get('/', getInvoices);

// Update invoice
router.put('/:id', updateInvoice);

// Delete invoice
router.delete('/:id', deleteInvoice);

export default router;