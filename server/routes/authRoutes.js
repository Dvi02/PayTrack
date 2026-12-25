import express from 'express';

import {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    changePassword
} from '../controllers/authController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Authentication
router.post('/register', registerUser);
router.post('/login', loginUser);

// Profile Management
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);

// Password Management
router.put('/change-password', authMiddleware, changePassword);

export default router;