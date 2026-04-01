import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate, validate } from '../middlewares';

/**
 * Authentication Routes
 * Handles user registration, login, and profile management
 */
const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 * Public route
 */
router.post(
  '/register',
  authController.registerValidation,
  validate,
  authController.register
);

/**
 * POST /api/auth/login
 * Login existing user
 * Public route
 */
router.post(
  '/login',
  authController.loginValidation,
  validate,
  authController.login
);

/**
 * GET /api/auth/me
 * Get current user profile
 * Protected route
 */
router.get('/me', authenticate, authController.getProfile);

/**
 * GET /api/auth/verify
 * Verify JWT token validity
 * Protected route
 */
router.get('/verify', authenticate, authController.verifyToken);

export default router;
