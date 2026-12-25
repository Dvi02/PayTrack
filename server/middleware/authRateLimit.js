import { rateLimit } from 'express-rate-limit';

const rateLimitResponse = (message) => ({
  success: false,
  message
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Too many login attempts. Please try again in 15 minutes.'
  )
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Too many registration attempts. Please try again in an hour.'
  )
});
