import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { userService } from '../services/user.service.js';

export const COOKIE_NAME = 'fish_token';

/**
 * Generates signed JWT token for virtual identity
 */
export const signToken = (payload) => {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN
  });
};

/**
 * Configures secure httpOnly cookie options
 * Key academic rationale:
 * httpOnly: true prevents malicious JavaScript on the page from reading the cookie (blocks XSS theft)
 * sameSite: 'lax' / 'strict' prevents Cross-Site Request Forgery (CSRF)
 */
export const getCookieOptions = () => ({
  httpOnly: true,
  secure: ENV.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
});

/**
 * Authentication Middleware
 * Enforces protected routes by validating JWT from cookie or Authorization header.
 */
export const requireAuth = async (req, res, next) => {
  try {
    let token = null;

    if (req.cookies && req.cookies[COOKIE_NAME]) {
      token = req.cookies[COOKIE_NAME];
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please log in or register to access this resource.'
      });
    }

    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    const user = await userService.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'The user account associated with this session no longer exists.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired session token. Please log in again.'
    });
  }
};

/**
 * Optional Authentication Middleware
 * Supports Guest Mode: if a valid session exists, attaches req.user; otherwise leaves it null without error.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.[COOKIE_NAME] || req.headers.authorization?.replace(/^Bearer /, '');
    if (token) {
      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      req.user = await userService.findById(decoded.id);
    }
  } catch {
    req.user = null;
  }
  next();
};
