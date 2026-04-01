import mongoose, { Schema, Document } from 'mongoose';
import { IFeedback } from '../types';

/**
 * Feedback Document Interface
 * Extends IFeedback with Mongoose Document methods
 */
export interface IFeedbackDocument extends Omit<IFeedback, '_id'>, Document {}

/**
 * Feedback Schema
 * Stores structured feedback from interviewer to candidate
 */
const FeedbackSchema = new Schema<IFeedbackDocument>(
  {
    sessionId: {
      type: String,
      required: [true, 'Session ID is required'],
      unique: true,
      index: true,
    },
    interviewerId: {
      type: String,
      required: [true, 'Interviewer ID is required'],
      ref: 'User',
    },
    candidateId: {
      type: String,
      required: [true, 'Candidate ID is required'],
      ref: 'User',
    },
    ratings: {
      problemSolving: {
        type: Number,
        required: [true, 'Problem solving rating is required'],
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5'],
      },
      codeQuality: {
        type: Number,
        required: [true, 'Code quality rating is required'],
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5'],
      },
      communication: {
        type: Number,
        required: [true, 'Communication rating is required'],
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5'],
      },
    },
    comments: {
      type: String,
      required: [true, 'Comments are required'],
      trim: true,
      minlength: [10, 'Comments must be at least 10 characters'],
      maxlength: [2000, 'Comments cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/**
 * Index for efficient querying
 * Feedback can be queried by candidate or interviewer
 */
FeedbackSchema.index({ candidateId: 1 });
FeedbackSchema.index({ interviewerId: 1 });

/**
 * Feedback Model
 * Used to interact with the feedback collection
 */
const Feedback = mongoose.model<IFeedbackDocument>('Feedback', FeedbackSchema);

export default Feedback;
