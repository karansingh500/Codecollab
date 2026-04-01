import { Response } from 'express';
import { body } from 'express-validator';
import { AuthRequest } from '../middlewares';
import * as feedbackService from '../services/feedbackService';
import { successResponse, errorResponse } from '../utils/response';
import logger from '../utils/logger';

/**
 * Feedback Controller
 * Handles HTTP requests for feedback management endpoints
 */

/**
 * Validation rules for submitting feedback
 */
export const submitFeedbackValidation = [
  body('problemSolving')
    .isInt({ min: 1, max: 5 })
    .withMessage('Problem solving rating must be between 1 and 5'),
  body('codeQuality')
    .isInt({ min: 1, max: 5 })
    .withMessage('Code quality rating must be between 1 and 5'),
  body('communication')
    .isInt({ min: 1, max: 5 })
    .withMessage('Communication rating must be between 1 and 5'),
  body('comments')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Comments must be between 10 and 2000 characters'),
];

/**
 * Submit feedback for a session
 * POST /api/feedback/:sessionId
 * Protected route - interviewer only
 */
export const submitFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { sessionId } = req.params;
    const { problemSolving, codeQuality, communication, comments } = req.body;

    const feedback = await feedbackService.submitFeedback(
      sessionId,
      req.user.userId,
      {
        problemSolving,
        codeQuality,
        communication,
        comments,
      }
    );

    res.status(201).json(
      successResponse(feedback, 'Feedback submitted successfully')
    );
  } catch (error: any) {
    logger.error('Submit feedback error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Get feedback for a session
 * GET /api/feedback/:sessionId
 * Protected route
 */
export const getFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { sessionId } = req.params;

    const feedback = await feedbackService.getFeedback(
      sessionId,
      req.user.userId
    );

    res.status(200).json(
      successResponse(feedback, 'Feedback retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get feedback error:', error);
    res.status(404).json(errorResponse(error.message));
  }
};

/**
 * Get all feedback for current user
 * GET /api/feedback/my-feedback
 * Protected route
 */
export const getMyFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const { role, userId } = req.user;

    let feedbacks;
    if (role === 'CANDIDATE') {
      feedbacks = await feedbackService.getCandidateFeedback(userId);
    } else {
      feedbacks = await feedbackService.getInterviewerFeedback(userId);
    }

    res.status(200).json(
      successResponse(feedbacks, 'Feedback retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get my feedback error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};

/**
 * Get feedback statistics for current user
 * GET /api/feedback/stats
 * Protected route - candidate only
 */
export const getMyStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json(errorResponse('Authentication required'));
      return;
    }

    const stats = await feedbackService.getCandidateStats(req.user.userId);

    res.status(200).json(
      successResponse(stats, 'Statistics retrieved successfully')
    );
  } catch (error: any) {
    logger.error('Get stats error:', error);
    res.status(400).json(errorResponse(error.message));
  }
};
