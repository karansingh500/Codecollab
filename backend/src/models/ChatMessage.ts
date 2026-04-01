import mongoose, { Schema, Document } from 'mongoose';
import { IChatMessage } from '../types';

/**
 * ChatMessage Document Interface
 * Extends IChatMessage with Mongoose Document methods
 */
export interface IChatMessageDocument extends Omit<IChatMessage, '_id'>, Document {}

/**
 * ChatMessage Schema
 * Stores chat messages for interview sessions
 */
const ChatMessageSchema = new Schema<IChatMessageDocument>(
  {
    sessionId: {
      type: String,
      required: [true, 'Session ID is required'],
      index: true,
    },
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      ref: 'User',
    },
    userName: {
      type: String,
      required: [true, 'User name is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

/**
 * Index for efficient querying
 * Messages are typically queried by session ID and sorted by timestamp
 */
ChatMessageSchema.index({ sessionId: 1, timestamp: 1 });

/**
 * ChatMessage Model
 * Used to interact with the chat messages collection
 */
const ChatMessage = mongoose.model<IChatMessageDocument>('ChatMessage', ChatMessageSchema);

export default ChatMessage;
