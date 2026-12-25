import express from 'express';

import {
  createCustomer,
  getCustomers,
  updateCustomer,
  deleteCustomer
} from '../controllers/customerController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All customer routes require authentication
router.use(authMiddleware);

// Create customer
router.post('/', createCustomer);

// Get all customers
router.get('/', getCustomers);

// Update customer
router.put('/:id', updateCustomer);

// Delete customer
router.delete('/:id', deleteCustomer);

export default router;