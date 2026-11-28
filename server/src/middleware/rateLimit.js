import rateLimit from 'express-rate-limit';

/**
 * Advanced MERN Security: Rate limiting to prevent brute-force attacks on auth endpoints
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts from this IP. Please try again after 15 minutes.'
  }
});

/**
 * Rate limiting for game action endpoints to prevent automated bot answer guessing
 */
export const gameActionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 actions per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many game actions submitted. Please pace your attempts.'
  }
});
