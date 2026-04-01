import { Session, User } from '../models';
import { SessionState, ProgrammingLanguage } from '../types';
import { isValidSessionId } from '../utils/helpers';
import logger from '../utils/logger';

/**
 * Session Service
 * Handles business logic for interview session management
 */

/**
 * Create a new interview session
 * @param interviewerId - ID of the user creating the session
 * @param language - Programming language for the session
 * @returns Created session data
 */
export const createSession = async (
  interviewerId: string,
  language: ProgrammingLanguage = ProgrammingLanguage.JAVASCRIPT
) => {
  // Verify interviewer exists
  const interviewer = await User.findById(interviewerId);
  if (!interviewer) {
    throw new Error('Interviewer not found');
  }

  // Create new session
  const session = new Session({
    interviewer: interviewerId,
    language,
    state: SessionState.CREATED,
    code: `// Welcome to CodeCollab!\n// Start coding here...\n\n`,
  });

  await session.save();

  logger.info(`Session created: ${session.sessionId} by ${interviewer.email}`);

  return {
    sessionId: session.sessionId,
    state: session.state,
    language: session.language,
    code: session.code,
    createdAt: session.createdAt,
  };
};

/**
 * Join an existing session as candidate
 * @param sessionId - Session ID to join
 * @param candidateId - ID of the user joining
 * @returns Updated session data
 */
export const joinSession = async (sessionId: string, candidateId: string) => {
  // Validate session ID format
  if (!isValidSessionId(sessionId)) {
    throw new Error('Invalid session ID format');
  }

  // Find session
  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });
  if (!session) {
    throw new Error('Session not found');
  }

  // Check if session is already full
  if (session.candidate) {
    throw new Error('Session is already full');
  }

  // Check if session is not completed
  if (session.state === SessionState.COMPLETED) {
    throw new Error('This session has already been completed');
  }

  // Verify candidate exists
  const candidate = await User.findById(candidateId);
  if (!candidate) {
    throw new Error('User not found');
  }

  // User cannot join their own session as candidate
  if (session.interviewer === candidateId) {
    throw new Error('You cannot join your own session as a candidate');
  }

  // Update session
  session.candidate = candidateId;
  session.state = SessionState.ACTIVE;
  await session.save();

  logger.info(`User ${candidate.email} joined session ${sessionId}`);

  return {
    sessionId: session.sessionId,
    state: session.state,
    language: session.language,
    code: session.code,
    interviewer: session.interviewer,
    candidate: session.candidate,
  };
};

/**
 * Get session details
 * @param sessionId - Session ID
 * @param userId - ID of user requesting (for authorization)
 * @returns Session data
 */
export const getSession = async (sessionId: string, userId: string) => {
  // Validate session ID format
  if (!isValidSessionId(sessionId)) {
    throw new Error('Invalid session ID format');
  }

  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() })
    .populate('interviewer', 'name email role')
    .populate('candidate', 'name email role');

  if (!session) {
    throw new Error('Session not found');
  }

  // Check authorization - user must be part of the session
  const isParticipant =
    (session.interviewer as any)._id.toString() === userId ||
    (session.candidate as any)?._id.toString() === userId;

  if (!isParticipant) {
    throw new Error('You do not have access to this session');
  }

  return session;
};

/**
 * Complete a session
 * @param sessionId - Session ID
 * @param userId - ID of user completing (must be interviewer)
 * @returns Updated session data
 */
export const completeSession = async (sessionId: string, userId: string) => {
  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });

  if (!session) {
    throw new Error('Session not found');
  }

  // Only interviewer can complete session
  if (session.interviewer !== userId) {
    throw new Error('Only the interviewer can complete the session');
  }

  if (session.state === SessionState.COMPLETED) {
    throw new Error('Session is already completed');
  }

  session.state = SessionState.COMPLETED;
  session.completedAt = new Date();
  await session.save();

  logger.info(`Session completed: ${sessionId}`);

  return {
    sessionId: session.sessionId,
    state: session.state,
    completedAt: session.completedAt,
  };
};

/**
 * Update session code
 * @param sessionId - Session ID
 * @param code - Updated code content
 * @param userId - ID of user updating
 */
export const updateSessionCode = async (
  sessionId: string,
  code: string,
  userId: string
) => {
  const session = await Session.findOne({ sessionId: sessionId.toUpperCase() });

  if (!session) {
    throw new Error('Session not found');
  }

  // Check authorization
  const isParticipant =
    session.interviewer === userId || session.candidate === userId;

  if (!isParticipant) {
    throw new Error('You do not have access to this session');
  }

  session.code = code;
  await session.save();

  return { success: true };
};

/**
 * Get user's sessions
 * @param userId - User ID
 * @returns Array of sessions
 */
export const getUserSessions = async (userId: string) => {
  const sessions = await Session.find({
    $or: [{ interviewer: userId }, { candidate: userId }],
  })
    .populate('interviewer', 'name email role')
    .populate('candidate', 'name email role')
    .sort({ createdAt: -1 })
    .limit(50);

  return sessions;
};
