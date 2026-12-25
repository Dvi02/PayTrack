import express from 'express';

import {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    changePassword
} from '../controllers/authController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import { loginLimiter, registerLimiter } from '../middleware/authRateLimit.js';

const router = express.Router();

// Authentication
router.post('/register', registerLimiter, registerUser);
router.post('/login', loginLimiter, loginUser);

// Profile Management
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);

// Password Management
router.put('/change-password', authMiddleware, changePassword);

export default router;