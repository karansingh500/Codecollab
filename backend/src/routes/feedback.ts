import { Router } from 'express';
import * as feedbackController from '../controllers/feedbackController';
import { authenticate, validate } from '../middlewares';

/**
 * Feedback Routes
 * Handles interview feedback management endpoints
 */
const router = Router();

// All feedback routes require authentication
router.use(authenticate);

/**
 * GET /api/feedback/my-feedback
 * Get all feedback for current user
 */
router.get('/my-feedback', feedbackController.getMyFeedback);

/**
 * GET /api/feedback/stats
 * Get feedback statistics for current user
 */
router.get('/stats', feedbackController.getMyStats);

/**
 * POST /api/feedback/:sessionId
 * Submit feedback for a session
 */
router.post(
  '/:sessionId',
  feedbackController.submitFeedbackValidation,
  validate,
  feedbackController.submitFeedback
);

/**
 * GET /api/feedback/:sessionId
 * Get feedback for a session
 */
router.get('/:sessionId', feedbackController.getFeedback);

export default router;
