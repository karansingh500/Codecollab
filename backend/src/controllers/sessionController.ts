import { Response } from 'express';
import { body, param } from 'express-validator';
import { AuthRequest } from '../middlewares';
import * as sessionService from '../services/sessionService';
import { successResponse, errorResponse } from '../utils/response';
import { ProgrammingLanguage } from '../types';
import logger from '../utils/logger';

/**
 * Session Controller
 * Handles HTTP requests for session management endpoints
 */

/**
 * Validation rules for creating a session
 */
export const createSessionValidation = [
  body('language')
    .optional()
    .isIn(Object.values(ProgrammingLanguage))
    .withMessage('Invalid programming language'),
];

/**
 * Validation rules for joining a session
 */
export const joinSessionValidation = [
  body('sessionId')
    .trim()
    .isLength({ min: 6, max: 6 })
    .isAlphanumeric()
    .toUpperCase()
    .withMessage('Session ID must be 6 alphanumeric characters'),
];

/**
 * Create a new interview session
 * POST /api/sessions
 * Protected route
 */
export const createSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { language } = req.body;

    const session = await sessionService.createSession(
      req.user.userId,
      language || ProgrammingLanguage.JAVASCRIPT
    );

    res.status(201).json(
      successResponse(session, 'Session created successfully')
    );
  } catch (error: any) {
    logger.error('Create session error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Join an existing session
 * POST /api/sessions/join
 * Protected route
 */
export const joinSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { sessionId } = req.body;

    const session = await sessionService.joinSession(
      sessionId,
      req.user.userId
    );

    res.status(200).json(
      successResponse(session, 'Successfully joined session')
    );
  } catch (error: any) {
    logger.error('Join session error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Get session details
 * GET /api/sessions/:sessionId
 * Protected route
 */
export const getSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { sessionId } = req.params;

    const session = await sessionService.getSession(
      sessionId,
      req.user.userId
    );

    res.status(200).json(
      successResponse(session, 'Session retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get session error:', error);
    res.status(404).json(errorResponse(error.message));
  }
};

/**
 * Complete a session
 * POST /api/sessions/:sessionId/complete
 * Protected route - interviewer only
 */
export const completeSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { sessionId } = req.params;

    const session = await sessionService.completeSession(
      sessionId,
      req.user.userId
    );

    res.status(200).json(
      successResponse(session, 'Session completed successfully')
    );
  } catch (error: any) {
    logger.error('Complete session error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Get user's sessions
 * GET /api/sessions/my-sessions
 * Protected route
 */
export const getUserSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const sessions = await sessionService.getUserSessions(req.user.userId);

    res.status(200).json(
      successResponse(sessions, 'Sessions retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get user sessions error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};
