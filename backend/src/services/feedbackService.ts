import { Feedback, Session } from '../models';
import { SessionState } from '../types';
import logger from '../utils/logger';

/**
 * Feedback Service
 * Handles business logic for interview feedback management
 */

interface FeedbackData {
  problemSolving: number;
  codeQuality: number;
  communication: number;
  comments: string;
}

/**
 * Submit feedback for a session
 * @param sessionId - Session ID
 * @param interviewerId - ID of interviewer submitting feedback
 * @param feedbackData - Ratings and comments
 * @returns Created feedback
 */
export const submitFeedback = async (
  sessionId: string,
  interviewerId: string,
  feedbackData: FeedbackData
) => {
  // Find session
  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });

  if (!session) {
    throw new Error('Session not found');
  }

  // Verify interviewer is part of this session
  if (session.interviewer !== interviewerId) {
    throw new Error('Only the interviewer can submit feedback');
  }

  // Check if session has a candidate
  if (!session.candidate) {
    throw new Error('Cannot submit feedback for a session without a candidate');
  }

  // Check if session is completed
  if (session.state !== SessionState.COMPLETED) {
    throw new Error('Feedback can only be submitted for completed sessions');
  }

  // Check if feedback already exists
  const existingFeedback = await Feedback.findOne({ sessionId: session.sessionId });
  if (existingFeedback) {
    throw new Error('Feedback already submitted for this session');
  }

  // Validate ratings (1-5)
  const { problemSolving, codeQuality, communication, comments } = feedbackData;

  if (
    ![problemSolving, codeQuality, communication].every(
      (rating) => rating >= 1 && rating <= 5
    )
  ) {
    throw new Error('All ratings must be between 1 and 5');
  }

  // Create feedback
  const feedback = new Feedback({
    sessionId: session.sessionId,
    interviewerId,
    candidateId: session.candidate,
    ratings: {
      problemSolving,
      codeQuality,
      communication,
    },
    comments,
  });

  await feedback.save();

  logger.info(`Feedback submitted for session ${sessionId}`);

  return feedback;
};

/**
 * Get feedback for a session
 * @param sessionId - Session ID
 * @param userId - ID of user requesting (for authorization)
 * @returns Feedback data
 */
export const getFeedback = async (sessionId: string, userId: string) => {
  // Find session to verify access
  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });

  if (!session) {
    throw new Error('Session not found');
  }

  // Check if user is part of this session
  const isParticipant =
    session.interviewer === userId || session.candidate === userId;

  if (!isParticipant) {
    throw new Error('You do not have access to this feedback');
  }

  // Get feedback
  const feedback = await Feedback.findOne({ sessionId: session.sessionId })
    .populate('interviewerId', 'name email')
    .populate('candidateId', 'name email');

  if (!feedback) {
    throw new Error('No feedback found for this session');
  }

  return feedback;
};

/**
 * Get all feedback received by a candidate
 * @param candidateId - Candidate user ID
 * @returns Array of feedback
 */
export const getCandidateFeedback = async (candidateId: string) => {
  const feedbacks = await Feedback.find({ candidateId })
    .populate('interviewerId', 'name email')
    .populate('sessionId')
    .sort({ createdAt: -1 });

  return feedbacks;
};

/**
 * Get all feedback given by an interviewer
 * @param interviewerId - Interviewer user ID
 * @returns Array of feedback
 */
export const getInterviewerFeedback = async (interviewerId: string) => {
  const feedbacks = await Feedback.find({ interviewerId })
    .populate('candidateId', 'name email')
    .populate('sessionId')
    .sort({ createdAt: -1 });

  return feedbacks;
};

/**
 * Get feedback statistics for a candidate
 * @param candidateId - Candidate user ID
 * @returns Average ratings and total count
 */
export const getCandidateStats = async (candidateId: string) => {
  const feedbacks = await Feedback.find({ candidateId });

  if (feedbacks.length === 0) {
    return {
      totalSessions: 0,
      averageRatings: {
        problemSolving: 0,
        codeQuality: 0,
        communication: 0,
        overall: 0,
      },
    };
  }

  // Calculate averages
  const totals = feedbacks.reduce(
    (acc, feedback) => {
      acc.problemSolving += feedback.ratings.problemSolving;
      acc.codeQuality += feedback.ratings.codeQuality;
      acc.communication += feedback.ratings.communication;
      return acc;
    },
    { problemSolving: 0, codeQuality: 0, communication: 0 }
  );

  const count = feedbacks.length;

  return {
    totalSessions: count,
    averageRatings: {
      problemSolving: +(totals.problemSolving / count).toFixed(2),
      codeQuality: +(totals.codeQuality / count).toFixed(2),
      communication: +(totals.communication / count).toFixed(2),
      overall: +(
        (totals.problemSolving + totals.codeQuality + totals.communication) /
        (count * 3)
      ).toFixed(2),
    },
  };
};
