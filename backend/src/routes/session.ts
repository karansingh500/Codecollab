import { Router } from 'express';
import * as sessionController from '../controllers/sessionController';
import { authenticate, validate } from '../middlewares';

/**
 * Session Routes
 * Handles interview session management endpoints
 */
const router = Router();

// All session routes require authentication
router.use(authenticate);

/**
 * POST /api/sessions
 * Create a new interview session
 */
router.post(
  '/',
  sessionController.createSessionValidation,
  validate,
  sessionController.createSession
);

/**
 * POST /api/sessions/join
 * Join an existing session
 */
router.post(
  '/join',
  sessionController.joinSessionValidation,
  validate,
  sessionController.joinSession
);

/**
 * GET /api/sessions/my-sessions
 * Get all sessions for current user
 */
router.get('/my-sessions', sessionController.getUserSessions);

/**
 * GET /api/sessions/:sessionId
 * Get session details
 */
router.get('/:sessionId', sessionController.getSession);

/**
 * POST /api/sessions/:sessionId/complete
 * Complete a session (interviewer only)
 */
router.post('/:sessionId/complete', sessionController.completeSession);

export default router;
