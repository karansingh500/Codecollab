import { Response } from 'express';
import { body } from 'express-validator';
import { AuthRequest } from '../middlewares';
import * as authService from '../services/authService';
import { successResponse, errorResponse } from '../utils/response';
import { UserRole } from '../types';
import logger from '../utils/logger';

/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 */

/**
 * Validation rules for user registration
 */
export const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('role')
    .isIn(Object.values(UserRole))
    .withMessage('Invalid role. Must be INTERVIEWER or CANDIDATE'),
];

/**
 * Validation rules for user login
 */
export const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, password, name, role } = req.body;

    const result = await authService.registerUser(email, password, name, role);

    logger.info(`New user registered: ${email} (${role})`);

    res.status(201).json(
      successResponse(result, 'User registered successfully')
    );
  } catch (error: any) {
    logger.error('Registration error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Login existing user
 * POST /api/auth/login
 */
export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const result = await authService.loginUser(email, password);

    logger.info(`User logged in: ${email}`);

    res.status(200).json(
      successResponse(result, 'Login successful')
    );
  } catch (error: any) {
    logger.error('Login error:', error);
    res.status(401).json(errorResponse(error.message));
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 * Protected route - requires authentication
 */
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json(
      successResponse(user, 'Profile retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get profile error:', error);
    res.status(404).json(errorResponse(error.message));
  }
};

/**
 * Verify token validity
 * GET /api/auth/verify
 * Protected route - requires authentication
 */
export const verifyToken = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Invalid token'));
      return;
    }

    res.status(200).json(
      successResponse({ valid: true, user: req.user }, 'Token is valid')
    );
  } catch (error: any) {
    res.status(401).json(errorResponse('Invalid token'));
  }
};
