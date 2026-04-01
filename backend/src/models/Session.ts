import mongoose, { Schema, Document } from 'mongoose';
import { ISession, SessionState, ProgrammingLanguage } from '../types';
import { generateSessionId } from '../utils/helpers';

/**
 * Session Document Interface
 * Extends ISession with Mongoose Document methods
 */
export interface ISessionDocument extends Omit<ISession, '_id'>, Document {}

/**
 * Session Schema
 * Defines the structure for interview session documents
 */
const SessionSchema = new Schema<ISessionDocument>(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      minlength: 6,
      maxlength: 6,
      default: generateSessionId,
      index: true,
    },
    interviewer: {
      type: String,
      required: [true, 'Interviewer ID is required'],
      ref: 'User',
    },
    candidate: {
      type: String,
      ref: 'User',
      default: null,
    },
    state: {
      type: String,
      enum: Object.values(SessionState),
      default: SessionState.CREATED,
      required: true,
    },
    language: {
      type: String,
      enum: Object.values(ProgrammingLanguage),
      default: ProgrammingLanguage.JAVASCRIPT,
      required: true,
    },
    code: {
      type: String,
      default: '',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/**
 * Pre-save middleware to generate unique session ID
 * Ensures session ID is unique before saving
 */
SessionSchema.pre('validate', async function (next) {
  if (!this.isNew) return next();

  try {
    // `required` validators run before `pre('save')`, so ensure `sessionId`
    // is set before validation.
    if (!this.sessionId) {
      this.sessionId = generateSessionId();
    }

    // Ensure uniqueness (collision is very rare, but handle it deterministically)
    let exists = await mongoose.model('Session').findOne({ sessionId: this.sessionId });
    while (exists) {
      this.sessionId = generateSessionId();
      exists = await mongoose.model('Session').findOne({ sessionId: this.sessionId });
    }

    next();
  } catch (error: any) {
    next(error);
  }
});

/**
 * Index for efficient querying
 * Composite index for finding active sessions by user
 */
SessionSchema.index({ interviewer: 1, state: 1 });
SessionSchema.index({ candidate: 1, state: 1 });
SessionSchema.index({ createdAt: -1 });

/**
 * Session Model
 * Used to interact with the sessions collection
 */
const Session = mongoose.model<ISessionDocument>('Session', SessionSchema);

export default Session;
